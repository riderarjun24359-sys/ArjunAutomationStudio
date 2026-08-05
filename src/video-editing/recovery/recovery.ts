import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  TimelineDataModel,
  TimelineDocumentSnapshot,
} from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { RecoverySnapshot } from "../types.js";

export interface RecoveryPayload {
  readonly snapshot: RecoverySnapshot;
  readonly timeline: TimelineDocumentSnapshot;
  readonly meta?: Readonly<Record<string, string>>;
}

/**
 * Crash recovery / auto backup / session restore — in-memory serializable store.
 */
export interface RecoveryStore {
  checkpoint(kind: RecoverySnapshot["kind"], note?: string): RecoverySnapshot;
  list(kind?: RecoverySnapshot["kind"]): readonly RecoverySnapshot[];
  get(id: string): RecoveryPayload | undefined;
  latest(kind?: RecoverySnapshot["kind"]): RecoveryPayload | undefined;
  restore(id: string): RecoveryPayload;
  /** Logical auto-backup tick */
  tick(nowMs: number): RecoverySnapshot | undefined;
  setBackupIntervalMs(ms: number): void;
  getBackupIntervalMs(): number;
  clear(): void;
  /** Serializable export for persistence layers */
  serialize(): string;
  hydrate(serialized: string): number;
}

export function createRecoveryStore(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  projectId: () => string;
  backupIntervalMs?: number;
}): RecoveryStore {
  const { events, timeline, timelineId, sessionId, projectId } = deps;
  let backupIntervalMs = deps.backupIntervalMs ?? 15_000;
  let lastBackupAt = 0;
  let seq = 0;
  const payloads = new Map<string, RecoveryPayload>();

  function create(kind: RecoverySnapshot["kind"], note?: string): RecoverySnapshot {
    const id = `recovery-${kind}-${++seq}`;
    const snap: RecoverySnapshot = Object.freeze({
      id,
      kind,
      sessionId: sessionId(),
      projectId: projectId(),
      timelineId: timelineId(),
      createdAt: new Date(),
      ...(note !== undefined ? { note } : {}),
    });
    const payload: RecoveryPayload = Object.freeze({
      snapshot: snap,
      timeline: timeline.exportSnapshot(timelineId()),
    });
    payloads.set(id, payload);
    events.publish("video-editing.recovery.checkpoint", {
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
      timeline.importSnapshot(payload.timeline);
      events.publish("video-editing.recovery.restored", {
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
      return create("backup", "auto backup");
    },

    setBackupIntervalMs(ms) {
      if (ms < 0) {
        throw new Error("backup interval must be >= 0");
      }
      backupIntervalMs = ms;
    },

    getBackupIntervalMs() {
      return backupIntervalMs;
    },

    clear() {
      payloads.clear();
    },

    serialize() {
      const rows = [...payloads.values()].map((p) => ({
        snapshot: {
          ...p.snapshot,
          createdAt: p.snapshot.createdAt.toISOString(),
        },
        timeline: p.timeline,
      }));
      return JSON.stringify(rows);
    },

    hydrate(serialized) {
      const rows = JSON.parse(serialized) as Array<{
        snapshot: Omit<RecoverySnapshot, "createdAt"> & { createdAt: string };
        timeline: TimelineDocumentSnapshot;
      }>;
      let count = 0;
      for (const row of rows) {
        const snap: RecoverySnapshot = Object.freeze({
          ...row.snapshot,
          createdAt: new Date(row.snapshot.createdAt),
        });
        payloads.set(
          snap.id,
          Object.freeze({ snapshot: snap, timeline: row.timeline }),
        );
        count += 1;
        const num = Number(snap.id.split("-").pop());
        if (!Number.isNaN(num)) {
          seq = Math.max(seq, num);
        }
      }
      return count;
    },
  };
}
