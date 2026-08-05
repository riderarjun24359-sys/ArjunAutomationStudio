import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../../project-asset-foundation/asset-registry/asset-registry.js";
import type { VersionHistory } from "../../project-asset-foundation/version-history/version-history.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { AutosaveRecord, DesignDocumentSnapshot } from "../types.js";

export interface AutosaveStore {
  markDirty(): void;
  isDirty(): boolean;
  clearDirty(): void;
  saveNow(note?: string): AutosaveRecord;
  tick(nowMs: number): AutosaveRecord | undefined;
  setIntervalMs(intervalMs: number): void;
  getIntervalMs(): number;
  latest(): AutosaveRecord | undefined;
  list(): readonly AutosaveRecord[];
  getSnapshot(revision: number): DesignDocumentSnapshot | undefined;
  latestSafePayload(): string | undefined;
  setMaxRevisions(n: number): void;
}

export function createAutosaveStore(deps: {
  events: EventBus;
  document: DesignDocument;
  documentId: () => string;
  sessionId: () => string;
  projectId: () => string;
  assets?: AssetRegistry;
  versions?: VersionHistory;
  intervalMs?: number;
  maxRevisions?: number;
}): AutosaveStore {
  const {
    events,
    document,
    documentId,
    sessionId,
    projectId,
    assets,
    versions,
  } = deps;

  let dirty = false;
  let intervalMs = deps.intervalMs ?? 5_000;
  let maxRevisions = deps.maxRevisions ?? 50;
  let lastSaveAt = 0;
  let revision = 0;
  const records: AutosaveRecord[] = [];
  const snapshots = new Map<number, DesignDocumentSnapshot>();
  let slotA: string | undefined;
  let slotB: string | undefined;
  let writeSlot: "A" | "B" = "A";
  const docAssetId = () => `design-document-${documentId()}`;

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
    const id = docAssetId();
    if (!assets.has(id)) {
      try {
        assets.register({
          id,
          projectId: projectId(),
          name: `Design Document ${documentId()}`,
          kind: "project-file",
        });
      } catch {
        return undefined;
      }
    }
    return assets.has(id) ? id : undefined;
  }

  function writeSafe(snap: DesignDocumentSnapshot, rev: number): void {
    const payload = JSON.stringify({
      schemaVersion: 1,
      revision: rev,
      documentId: documentId(),
      sessionId: sessionId(),
      savedAt: new Date().toISOString(),
      document: snap,
      checksum: `${rev}:${snap.documentId}:${snap.nodes.length}`,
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
    const snap = document.exportSnapshot();
    snapshots.set(revision, snap);
    writeSafe(snap, revision);
    const assetId = ensureAsset();
    let versionId: string | undefined;
    if (assetId && versions) {
      try {
        versionId = versions.record({
          assetId,
          label: `autosave-${revision}`,
          note: note ?? "autosave",
          createdBy: "design-editing.autosave",
        }).id;
      } catch {
        // best-effort
      }
    }
    const record: AutosaveRecord = Object.freeze({
      revision,
      documentId: documentId(),
      sessionId: sessionId(),
      savedAt: new Date(),
      ...(versionId !== undefined ? { versionId } : {}),
      ...(note !== undefined ? { note } : {}),
    });
    records.push(record);
    prune();
    dirty = false;
    lastSaveAt = Date.now();
    events.publish("design-editing.autosaved", {
      sessionId: sessionId(),
      documentId: documentId(),
      revision,
    });
    events.publish("design-editing.dirty.changed", {
      sessionId: sessionId(),
      dirty: false,
    });
    return record;
  }

  return {
    markDirty() {
      if (!dirty) {
        dirty = true;
        events.publish("design-editing.dirty.changed", {
          sessionId: sessionId(),
          dirty: true,
        });
      }
    },

    isDirty() {
      return dirty;
    },

    clearDirty() {
      dirty = false;
    },

    saveNow(note) {
      return attemptSave(note);
    },

    tick(nowMs) {
      if (!dirty) {
        return undefined;
      }
      if (nowMs - lastSaveAt < intervalMs) {
        return undefined;
      }
      return attemptSave("interval");
    },

    setIntervalMs(ms) {
      intervalMs = Math.max(250, ms);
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

    latestSafePayload() {
      return writeSlot === "A" ? slotB ?? slotA : slotA ?? slotB;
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
