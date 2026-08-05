import type { TimelineDocumentSnapshot } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { RecoverySnapshot } from "../types.js";
import { VIDEO_EDITING_VERSION } from "../types.js";

export const SESSION_RESTORE_SCHEMA_VERSION = 1;

export interface SessionEnvelope {
  readonly schemaVersion: number;
  readonly editorVersion: string;
  readonly snapshot: RecoverySnapshot;
  readonly timeline: TimelineDocumentSnapshot;
  readonly meta?: Readonly<Record<string, string>>;
}

export type SessionRestoreVerdict =
  | { readonly ok: true; readonly envelope: SessionEnvelope; readonly repaired: boolean }
  | {
      readonly ok: false;
      readonly reason: string;
      readonly code:
        | "parse-error"
        | "schema-mismatch"
        | "missing-fields"
        | "invalid-timeline"
        | "version-unsupported";
    };

/**
 * Session restore validation — schema/version checks, reject/repair invalid sessions.
 */
export interface SessionRestoreValidator {
  schemaVersion(): number;
  wrap(payload: {
    snapshot: RecoverySnapshot;
    timeline: TimelineDocumentSnapshot;
    meta?: Readonly<Record<string, string>>;
  }): SessionEnvelope;
  serialize(envelope: SessionEnvelope): string;
  validate(serialized: string): SessionRestoreVerdict;
  validateEnvelope(envelope: unknown): SessionRestoreVerdict;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function repairEnvelope(raw: Record<string, unknown>): SessionEnvelope | undefined {
  const snapshot = raw.snapshot;
  const timeline = raw.timeline;
  if (!isRecord(snapshot) || !isRecord(timeline)) {
    return undefined;
  }
  if (
    typeof snapshot.id !== "string" ||
    typeof snapshot.sessionId !== "string" ||
    typeof snapshot.projectId !== "string" ||
    typeof snapshot.timelineId !== "string"
  ) {
    return undefined;
  }
  if (typeof timeline.id !== "string" && !isRecord(timeline.timeline)) {
    // TimelineDocumentSnapshot typically has timeline + clips; accept either shape
  }
  const kind = snapshot.kind;
  if (kind !== "crash" && kind !== "backup" && kind !== "session") {
    return undefined;
  }
  const createdAt =
    snapshot.createdAt instanceof Date
      ? snapshot.createdAt
      : new Date(String(snapshot.createdAt ?? Date.now()));
  if (Number.isNaN(createdAt.getTime())) {
    return undefined;
  }
  const snap: RecoverySnapshot = Object.freeze({
    id: snapshot.id,
    kind,
    sessionId: snapshot.sessionId,
    projectId: snapshot.projectId,
    timelineId: snapshot.timelineId,
    createdAt,
    ...(typeof snapshot.note === "string" ? { note: snapshot.note } : {}),
  });
  const meta = isRecord(raw.meta)
    ? Object.freeze(
        Object.fromEntries(
          Object.entries(raw.meta).filter(
            (e): e is [string, string] => typeof e[1] === "string",
          ),
        ),
      )
    : undefined;
  return Object.freeze({
    schemaVersion:
      typeof raw.schemaVersion === "number"
        ? raw.schemaVersion
        : SESSION_RESTORE_SCHEMA_VERSION,
    editorVersion:
      typeof raw.editorVersion === "string"
        ? raw.editorVersion
        : VIDEO_EDITING_VERSION,
    snapshot: snap,
    timeline: timeline as unknown as TimelineDocumentSnapshot,
    ...(meta !== undefined ? { meta } : {}),
  });
}

export function createSessionRestoreValidator(): SessionRestoreValidator {
  return {
    schemaVersion() {
      return SESSION_RESTORE_SCHEMA_VERSION;
    },

    wrap(payload) {
      return Object.freeze({
        schemaVersion: SESSION_RESTORE_SCHEMA_VERSION,
        editorVersion: VIDEO_EDITING_VERSION,
        snapshot: payload.snapshot,
        timeline: payload.timeline,
        ...(payload.meta !== undefined ? { meta: payload.meta } : {}),
      });
    },

    serialize(envelope) {
      return JSON.stringify({
        ...envelope,
        snapshot: {
          ...envelope.snapshot,
          createdAt: envelope.snapshot.createdAt.toISOString(),
        },
      });
    },

    validate(serialized) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(serialized);
      } catch {
        return {
          ok: false,
          reason: "JSON parse failed",
          code: "parse-error",
        };
      }
      return this.validateEnvelope(parsed);
    },

    validateEnvelope(envelope) {
      if (!isRecord(envelope)) {
        return {
          ok: false,
          reason: "Envelope must be an object",
          code: "missing-fields",
        };
      }
      const schemaVersion = envelope.schemaVersion;
      if (typeof schemaVersion !== "number") {
        const repaired = repairEnvelope(envelope);
        if (!repaired) {
          return {
            ok: false,
            reason: "Missing schemaVersion and repair failed",
            code: "missing-fields",
          };
        }
        return { ok: true, envelope: repaired, repaired: true };
      }
      if (schemaVersion > SESSION_RESTORE_SCHEMA_VERSION) {
        return {
          ok: false,
          reason: `Unsupported schemaVersion ${schemaVersion}`,
          code: "version-unsupported",
        };
      }
      if (schemaVersion < 1) {
        return {
          ok: false,
          reason: `Invalid schemaVersion ${schemaVersion}`,
          code: "schema-mismatch",
        };
      }
      const repaired = repairEnvelope(envelope);
      if (!repaired) {
        return {
          ok: false,
          reason: "Required snapshot/timeline fields missing or invalid",
          code: "invalid-timeline",
        };
      }
      const tl = repaired.timeline as unknown as Record<string, unknown>;
      if (!isRecord(tl)) {
        return {
          ok: false,
          reason: "Timeline snapshot invalid",
          code: "invalid-timeline",
        };
      }
      return {
        ok: true,
        envelope: repaired,
        repaired: schemaVersion !== SESSION_RESTORE_SCHEMA_VERSION,
      };
    },
  };
}
