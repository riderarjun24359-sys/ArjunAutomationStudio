import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { DesignDocumentSnapshot, RecoverySnapshot } from "../types.js";

export interface RecoveryPayload {
  readonly snapshot: RecoverySnapshot;
  readonly document: DesignDocumentSnapshot;
}

export interface RecoveryStore {
  checkpoint(kind: RecoverySnapshot["kind"], note?: string): RecoverySnapshot;
  list(kind?: RecoverySnapshot["kind"]): readonly RecoverySnapshot[];
  get(id: string): RecoveryPayload | undefined;
  latest(kind?: RecoverySnapshot["kind"]): RecoveryPayload | undefined;
  restore(id: string): RecoveryPayload;
  tick(nowMs: number): RecoverySnapshot | undefined;
  setBackupIntervalMs(ms: number): void;
  serialize(): string;
  hydrate(serialized: string): number;
}

export function createRecoveryStore(deps: {
  events: EventBus;
  document: DesignDocument;
  documentId: () => string;
  sessionId: () => string;
  projectId: () => string;
  backupIntervalMs?: number;
}): RecoveryStore {
  const { events, document, documentId, sessionId, projectId } = deps;
  let backupIntervalMs = deps.backupIntervalMs ?? 15_000;
  let lastBackupAt = 0;
  let seq = 0;
  const payloads = new Map<string, RecoveryPayload>();

  function create(
    kind: RecoverySnapshot["kind"],
    note?: string,
  ): RecoverySnapshot {
    const id = `design-recovery-${kind}-${++seq}`;
    const snap: RecoverySnapshot = Object.freeze({
      id,
      kind,
      sessionId: sessionId(),
      projectId: projectId(),
      documentId: documentId(),
      createdAt: new Date(),
      ...(note !== undefined ? { note } : {}),
    });
    const payload: RecoveryPayload = Object.freeze({
      snapshot: snap,
      document: document.exportSnapshot(),
    });
    payloads.set(id, payload);
    events.publish("design-editing.recovery.checkpoint", {
      sessionId: sessionId(),
      recoveryId: id,
      kind,
    });
    return snap;
  }

  return {
    checkpoint(kind, note) {
      return create(kind, note);
    },

    list(kind) {
      const all = [...payloads.values()].map((p) => p.snapshot);
      const filtered = kind ? all.filter((s) => s.kind === kind) : all;
      return Object.freeze(
        filtered.sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
        ),
      );
    },

    get(id) {
      return payloads.get(id);
    },

    latest(kind) {
      const list = this.list(kind);
      const first = list[0];
      return first ? payloads.get(first.id) : undefined;
    },

    restore(id) {
      const payload = payloads.get(id);
      if (!payload) {
        throw new Error(`Recovery snapshot not found: ${id}`);
      }
      document.importSnapshot(payload.document);
      events.publish("design-editing.recovery.restored", {
        sessionId: sessionId(),
        recoveryId: id,
        kind: payload.snapshot.kind,
      });
      return payload;
    },

    tick(nowMs) {
      if (nowMs - lastBackupAt < backupIntervalMs) {
        return undefined;
      }
      lastBackupAt = nowMs;
      return create("backup", "interval backup");
    },

    setBackupIntervalMs(ms) {
      backupIntervalMs = Math.max(1_000, ms);
    },

    serialize() {
      return JSON.stringify(
        [...payloads.values()].map((p) => ({
          snapshot: {
            ...p.snapshot,
            createdAt: p.snapshot.createdAt.toISOString(),
          },
          document: p.document,
        })),
      );
    },

    hydrate(serialized) {
      const parsed = JSON.parse(serialized) as Array<{
        snapshot: Omit<RecoverySnapshot, "createdAt"> & { createdAt: string };
        document: DesignDocumentSnapshot;
      }>;
      let count = 0;
      for (const item of parsed) {
        const snap: RecoverySnapshot = Object.freeze({
          ...item.snapshot,
          createdAt: new Date(item.snapshot.createdAt),
        });
        payloads.set(
          snap.id,
          Object.freeze({ snapshot: snap, document: item.document }),
        );
        count += 1;
      }
      return count;
    },
  };
}
