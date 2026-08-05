import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  TimelineDataModel,
  TimelineDocumentSnapshot,
} from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { RecoverySnapshot } from "../types.js";
import {
  createSessionRestoreValidator,
  type SessionEnvelope,
  type SessionRestoreValidator,
  type SessionRestoreVerdict,
} from "./session-restore.js";

export interface RecoveryPayload {
  readonly snapshot: RecoverySnapshot;
  readonly timeline: TimelineDocumentSnapshot;
  readonly meta?: Readonly<Record<string, string>>;
}

/**
 * Crash recovery / auto backup / session restore — in-memory serializable store.
 * Release 0.1: schema-validated envelopes + reject/repair invalid sessions.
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
  /** Serializable export for persistence layers (schema envelope) */
  serialize(): string;
  hydrate(serialized: string): number;
  /** Validate a serialized session without applying it */
  validateSession(serialized: string): SessionRestoreVerdict;
  /** Restore from validated envelope JSON */
  restoreValidated(serialized: string): RecoveryPayload;
  sessionRestore(): SessionRestoreValidator;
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
  const sessionRestore = createSessionRestoreValidator();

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

  function applyEnvelope(envelope: SessionEnvelope): RecoveryPayload {
    const payload: RecoveryPayload = Object.freeze({
      snapshot: envelope.snapshot,
      timeline: envelope.timeline,
      ...(envelope.meta !== undefined ? { meta: envelope.meta } : {}),
    });
    payloads.set(envelope.snapshot.id, payload);
    timeline.importSnapshot(envelope.timeline);
    events.publish("video-editing.recovery.restored", {
      sessionId: sessionId(),
      recoveryId: envelope.snapshot.id,
      kind: envelope.snapshot.kind,
    });
    return payload;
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
      const rows = [...payloads.values()].map((p) =>
        sessionRestore.wrap({
          snapshot: p.snapshot,
          timeline: p.timeline,
          ...(p.meta !== undefined ? { meta: p.meta } : {}),
        }),
      );
      return JSON.stringify(
        rows.map((env) => ({
          ...env,
          snapshot: {
            ...env.snapshot,
            createdAt: env.snapshot.createdAt.toISOString(),
          },
        })),
      );
    },

    hydrate(serialized) {
      let rows: unknown;
      try {
        rows = JSON.parse(serialized);
      } catch {
        throw new Error("Recovery hydrate failed: invalid JSON");
      }
      if (!Array.isArray(rows)) {
        // Single envelope
        const verdict = sessionRestore.validateEnvelope(rows);
        if (!verdict.ok) {
          throw new Error(`Recovery hydrate rejected: ${verdict.reason}`);
        }
        payloads.set(
          verdict.envelope.snapshot.id,
          Object.freeze({
            snapshot: verdict.envelope.snapshot,
            timeline: verdict.envelope.timeline,
            ...(verdict.envelope.meta !== undefined
              ? { meta: verdict.envelope.meta }
              : {}),
          }),
        );
        return 1;
      }
      let count = 0;
      for (const row of rows) {
        const verdict = sessionRestore.validateEnvelope(row);
        if (!verdict.ok) {
          continue; // skip corrupt entries
        }
        const snap = verdict.envelope.snapshot;
        payloads.set(
          snap.id,
          Object.freeze({
            snapshot: snap,
            timeline: verdict.envelope.timeline,
            ...(verdict.envelope.meta !== undefined
              ? { meta: verdict.envelope.meta }
              : {}),
          }),
        );
        count += 1;
        const num = Number(snap.id.split("-").pop());
        if (!Number.isNaN(num)) {
          seq = Math.max(seq, num);
        }
      }
      return count;
    },

    validateSession(serialized) {
      // Accept array (latest) or single envelope
      try {
        const parsed = JSON.parse(serialized) as unknown;
        if (Array.isArray(parsed)) {
          const last = parsed[parsed.length - 1];
          return sessionRestore.validateEnvelope(last);
        }
        return sessionRestore.validateEnvelope(parsed);
      } catch {
        return {
          ok: false,
          reason: "JSON parse failed",
          code: "parse-error",
        };
      }
    },

    restoreValidated(serialized) {
      const verdict = this.validateSession(serialized);
      if (!verdict.ok) {
        throw new Error(`Invalid session: ${verdict.reason} (${verdict.code})`);
      }
      return applyEnvelope(verdict.envelope);
    },

    sessionRestore() {
      return sessionRestore;
    },
  };
}
