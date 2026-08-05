import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  TimelineDataModel,
  TimelineDocumentSnapshot,
} from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { AssetRegistry } from "../../project-asset-foundation/asset-registry/asset-registry.js";
import type { VersionHistory } from "../../project-asset-foundation/version-history/version-history.js";
import type { AutosaveRecord } from "../types.js";

export interface AutosaveStore {
  markDirty(): void;
  isDirty(): boolean;
  clearDirty(): void;
  saveNow(note?: string): AutosaveRecord;
  /** Logical tick — saves when dirty and interval elapsed (debounce window). */
  tick(nowMs: number): AutosaveRecord | undefined;
  setIntervalMs(intervalMs: number): void;
  getIntervalMs(): number;
  /** Debounce: ignore markDirty storms within window before allowing tick save. */
  setDebounceMs(ms: number): void;
  getDebounceMs(): number;
  latest(): AutosaveRecord | undefined;
  list(): readonly AutosaveRecord[];
  getSnapshot(revision: number): TimelineDocumentSnapshot | undefined;
  /** Corruption-safe dual-slot latest JSON (A/B). */
  latestSafePayload(): string | undefined;
  /** Retry stats for failed saves. */
  retryStats(): Readonly<{ failures: number; lastError?: string; retries: number }>;
  /** Max retained autosave revisions (ring buffer). */
  setMaxRevisions(n: number): void;
}

export function createAutosaveStore(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  projectId: () => string;
  assets?: AssetRegistry;
  versions?: VersionHistory;
  intervalMs?: number;
  debounceMs?: number;
  maxRetries?: number;
  maxRevisions?: number;
  /** Optional stable asset id for version history linkage */
  timelineAssetId?: string;
}): AutosaveStore {
  const {
    events,
    timeline,
    timelineId,
    sessionId,
    projectId,
    assets,
    versions,
  } = deps;

  let dirty = false;
  let intervalMs = deps.intervalMs ?? 5_000;
  let debounceMs = deps.debounceMs ?? 250;
  const maxRetries = deps.maxRetries ?? 3;
  let maxRevisions = deps.maxRevisions ?? 50;
  let lastSaveAt = 0;
  let lastDirtyAt = 0;
  let revision = 0;
  let failures = 0;
  let retries = 0;
  let lastError: string | undefined;
  const records: AutosaveRecord[] = [];
  const snapshots = new Map<number, TimelineDocumentSnapshot>();
  /** Dual-slot corruption-safe payloads */
  let slotA: string | undefined;
  let slotB: string | undefined;
  let writeSlot: "A" | "B" = "A";
  const timelineAssetId =
    deps.timelineAssetId ?? `timeline-doc-${timelineId()}`;

  function ensureTimelineAsset(): string | undefined {
    if (!assets) {
      return undefined;
    }
    if (!assets.has(timelineAssetId)) {
      const pid = projectId();
      if (!assets.list({ projectId: pid }).length && !assets.has(timelineAssetId)) {
        try {
          assets.register({
            id: timelineAssetId,
            projectId: pid,
            name: `Timeline ${timelineId()}`,
            kind: "project-file",
          });
        } catch {
          return undefined;
        }
      }
    }
    return assets.has(timelineAssetId) ? timelineAssetId : undefined;
  }

  function prune(): void {
    while (records.length > maxRevisions) {
      const old = records.shift();
      if (old) {
        snapshots.delete(old.revision);
      }
    }
  }

  function writeSafePayload(snap: TimelineDocumentSnapshot, rev: number): void {
    const payload = JSON.stringify({
      schemaVersion: 1,
      revision: rev,
      timelineId: timelineId(),
      sessionId: sessionId(),
      savedAt: new Date().toISOString(),
      timeline: snap,
      checksum: `${rev}:${snap.timeline?.id ?? timelineId()}:${(snap.clips ?? []).length}`,
    });
    if (writeSlot === "A") {
      slotA = payload;
      writeSlot = "B";
    } else {
      slotB = payload;
      writeSlot = "A";
    }
  }

  function attemptSave(note?: string): AutosaveRecord {
    let attempt = 0;
    let lastErr: unknown;
    while (attempt <= maxRetries) {
      try {
        revision += 1;
        const snap = timeline.exportSnapshot(timelineId());
        snapshots.set(revision, snap);
        writeSafePayload(snap, revision);
        let versionId: string | undefined;
        const assetId = ensureTimelineAsset();
        if (assetId && versions) {
          const ver = versions.record({
            assetId,
            label: `autosave-r${revision}`,
            note: note ?? "Video editing autosave",
            createdBy: "video-editing.autosave",
          });
          versionId = ver.id;
        }
        const record: AutosaveRecord = Object.freeze({
          revision,
          timelineId: timelineId(),
          sessionId: sessionId(),
          savedAt: new Date(),
          ...(versionId !== undefined ? { versionId } : {}),
          ...(note !== undefined ? { note } : {}),
        });
        records.push(record);
        prune();
        dirty = false;
        lastSaveAt = Date.now();
        lastError = undefined;
        events.publish("video-editing.dirty.changed", {
          sessionId: sessionId(),
          dirty: false,
        });
        events.publish("video-editing.autosaved", {
          sessionId: sessionId(),
          timelineId: timelineId(),
          revision,
        });
        return record;
      } catch (err) {
        attempt += 1;
        retries += 1;
        failures += 1;
        lastErr = err;
        lastError = err instanceof Error ? err.message : String(err);
        events.publish("video-editing.autosave.failed", {
          sessionId: sessionId(),
          attempt,
          error: lastError,
        });
      }
    }
    throw lastErr instanceof Error
      ? lastErr
      : new Error(String(lastErr ?? "Autosave failed"));
  }

  return {
    markDirty() {
      lastDirtyAt = Date.now();
      if (!dirty) {
        dirty = true;
        events.publish("video-editing.dirty.changed", {
          sessionId: sessionId(),
          dirty: true,
        });
      }
    },

    isDirty() {
      return dirty;
    },

    clearDirty() {
      if (dirty) {
        dirty = false;
        events.publish("video-editing.dirty.changed", {
          sessionId: sessionId(),
          dirty: false,
        });
      }
    },

    saveNow(note) {
      return attemptSave(note);
    },

    tick(nowMs) {
      if (!dirty) {
        return undefined;
      }
      if (nowMs - lastDirtyAt < debounceMs) {
        return undefined;
      }
      if (nowMs - lastSaveAt < intervalMs) {
        return undefined;
      }
      return this.saveNow("periodic autosave");
    },

    setIntervalMs(next) {
      if (next < 100) {
        throw new Error("Autosave interval must be >= 100ms");
      }
      intervalMs = next;
    },

    getIntervalMs() {
      return intervalMs;
    },

    setDebounceMs(ms) {
      if (ms < 0) {
        throw new Error("Autosave debounce must be >= 0");
      }
      debounceMs = ms;
    },

    getDebounceMs() {
      return debounceMs;
    },

    latest() {
      return records[records.length - 1];
    },

    list() {
      return Object.freeze([...records]);
    },

    getSnapshot(rev) {
      return snapshots.get(rev);
    },

    latestSafePayload() {
      // Prefer the slot that was written last (opposite of writeSlot)
      const preferred = writeSlot === "A" ? slotB : slotA;
      const fallback = writeSlot === "A" ? slotA : slotB;
      for (const payload of [preferred, fallback]) {
        if (!payload) {
          continue;
        }
        try {
          const parsed = JSON.parse(payload) as { schemaVersion?: number; checksum?: string };
          if (parsed.schemaVersion === 1 && typeof parsed.checksum === "string") {
            return payload;
          }
        } catch {
          // corrupted slot — try other
        }
      }
      return undefined;
    },

    retryStats() {
      return Object.freeze({
        failures,
        retries,
        ...(lastError !== undefined ? { lastError } : {}),
      });
    },

    setMaxRevisions(n) {
      if (n < 1) {
        throw new Error("maxRevisions must be >= 1");
      }
      maxRevisions = n;
      prune();
    },
  };
}
