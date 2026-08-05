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
  tick(nowMs: number): AutosaveRecord | undefined;
  setIntervalMs(intervalMs: number): void;
  getIntervalMs(): number;
  setDebounceMs(ms: number): void;
  getDebounceMs(): number;
  latest(): AutosaveRecord | undefined;
  list(): readonly AutosaveRecord[];
  getSnapshot(revision: number): TimelineDocumentSnapshot | undefined;
  latestSafePayload(): string | undefined;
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
  maxRevisions?: number;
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
  let maxRevisions = deps.maxRevisions ?? 50;
  let lastSaveAt = 0;
  let lastDirtyAt = 0;
  let revision = 0;
  const records: AutosaveRecord[] = [];
  const snapshots = new Map<number, TimelineDocumentSnapshot>();
  let slotA: string | undefined;
  let slotB: string | undefined;
  let writeSlot: "A" | "B" = "A";
  const timelineAssetId = () => `audio-timeline-${timelineId()}`;

  function prune(): void {
    while (records.length > maxRevisions) {
      const dropped = records.shift();
      if (dropped) {
        snapshots.delete(dropped.revision);
      }
    }
  }

  function ensureAsset(): string | undefined {
    if (!assets) {
      return undefined;
    }
    const id = timelineAssetId();
    if (!assets.has(id)) {
      try {
        assets.register({
          id,
          projectId: projectId(),
          name: `Audio Timeline ${timelineId()}`,
          kind: "project-file",
        });
      } catch {
        return undefined;
      }
    }
    return assets.has(id) ? id : undefined;
  }

  function writeSafe(snap: TimelineDocumentSnapshot, rev: number): void {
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
    revision += 1;
    const snap = timeline.exportSnapshot(timelineId());
    snapshots.set(revision, snap);
    writeSafe(snap, revision);
    let versionId: string | undefined;
    const assetId = ensureAsset();
    if (assetId && versions) {
      const ver = versions.record({
        assetId,
        label: `audio-autosave-r${revision}`,
        note: note ?? "Audio editing autosave",
        createdBy: "audio-editing.autosave",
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
    events.publish("audio-editing.dirty.changed", {
      sessionId: sessionId(),
      dirty: false,
    });
    events.publish("audio-editing.autosaved", {
      sessionId: sessionId(),
      timelineId: timelineId(),
      revision,
    });
    return record;
  }

  return {
    markDirty() {
      lastDirtyAt = Date.now();
      if (!dirty) {
        dirty = true;
        events.publish("audio-editing.dirty.changed", {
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
        events.publish("audio-editing.dirty.changed", {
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
      const preferred = writeSlot === "A" ? slotB : slotA;
      const fallback = writeSlot === "A" ? slotA : slotB;
      for (const payload of [preferred, fallback]) {
        if (!payload) {
          continue;
        }
        try {
          const parsed = JSON.parse(payload) as {
            schemaVersion?: number;
            checksum?: string;
          };
          if (
            parsed.schemaVersion === 1 &&
            typeof parsed.checksum === "string"
          ) {
            return payload;
          }
        } catch {
          // try other slot
        }
      }
      return undefined;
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
