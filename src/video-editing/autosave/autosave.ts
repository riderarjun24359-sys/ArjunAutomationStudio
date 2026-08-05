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
  /** Logical tick — saves when dirty and interval elapsed. */
  tick(nowMs: number): AutosaveRecord | undefined;
  setIntervalMs(intervalMs: number): void;
  getIntervalMs(): number;
  latest(): AutosaveRecord | undefined;
  list(): readonly AutosaveRecord[];
  getSnapshot(revision: number): TimelineDocumentSnapshot | undefined;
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
  let lastSaveAt = 0;
  let revision = 0;
  const records: AutosaveRecord[] = [];
  const snapshots = new Map<number, TimelineDocumentSnapshot>();
  const timelineAssetId =
    deps.timelineAssetId ?? `timeline-doc-${timelineId()}`;

  function ensureTimelineAsset(): string | undefined {
    if (!assets) {
      return undefined;
    }
    if (!assets.has(timelineAssetId)) {
      const pid = projectId();
      if (!assets.list({ projectId: pid }).length && !assets.has(timelineAssetId)) {
        // Register project-file asset for version history when project exists via side channel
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

  return {
    markDirty() {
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
      revision += 1;
      const snap = timeline.exportSnapshot(timelineId());
      snapshots.set(revision, snap);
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
      dirty = false;
      lastSaveAt = Date.now();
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
    },

    tick(nowMs) {
      if (!dirty) {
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

    latest() {
      return records[records.length - 1];
    },

    list() {
      return Object.freeze([...records]);
    },

    getSnapshot(rev) {
      return snapshots.get(rev);
    },
  };
}
