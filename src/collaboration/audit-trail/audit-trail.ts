import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export interface AuditEntry {
  readonly id: string;
  readonly action: string;
  readonly actorId: string;
  readonly workspaceId?: string;
  readonly resourceType?: string;
  readonly resourceId?: string;
  readonly outcome: "allowed" | "denied" | "recorded";
  readonly details?: Readonly<Record<string, unknown>>;
  readonly recordedAt: Date;
}

export interface RecordAuditInput {
  readonly id?: string;
  readonly action: string;
  readonly actorId: string;
  readonly workspaceId?: string;
  readonly resourceType?: string;
  readonly resourceId?: string;
  readonly outcome?: AuditEntry["outcome"];
  readonly details?: Readonly<Record<string, unknown>>;
}

export interface AuditTrail {
  /** Append-only; entries are immutable once recorded. */
  record(input: RecordAuditInput): AuditEntry;
  list(filter?: {
    actorId?: string;
    workspaceId?: string;
    action?: string;
    outcome?: AuditEntry["outcome"];
    limit?: number;
  }): readonly AuditEntry[];
  size(): number;
  /** Clear is available for test teardown only — not for production mutation. */
  clear(): void;
}

export interface AuditTrailDeps {
  readonly events: EventBus;
}

let seq = 0;

/**
 * Audit Trail — immutable-ish audit log of permission-sensitive actions.
 */
export function createAuditTrail(deps: AuditTrailDeps): AuditTrail {
  const { events } = deps;
  const entries: AuditEntry[] = [];

  return {
    record(input) {
      seq += 1;
      const id = input.id ?? `audit-${seq}`;
      const entry: AuditEntry = {
        id,
        action: input.action,
        actorId: input.actorId,
        outcome: input.outcome ?? "recorded",
        recordedAt: new Date(),
        ...(input.workspaceId !== undefined
          ? { workspaceId: input.workspaceId }
          : {}),
        ...(input.resourceType !== undefined
          ? { resourceType: input.resourceType }
          : {}),
        ...(input.resourceId !== undefined
          ? { resourceId: input.resourceId }
          : {}),
        ...(input.details !== undefined ? { details: input.details } : {}),
      };
      entries.push(Object.freeze(entry));
      events.publish("collaboration.audit.recorded", {
        auditId: id,
        action: input.action,
        actorId: input.actorId,
        outcome: entry.outcome,
      });
      return entry;
    },

    list(filter) {
      let result = [...entries];
      if (filter?.actorId !== undefined) {
        result = result.filter((e) => e.actorId === filter.actorId);
      }
      if (filter?.workspaceId !== undefined) {
        result = result.filter((e) => e.workspaceId === filter.workspaceId);
      }
      if (filter?.action !== undefined) {
        result = result.filter((e) => e.action === filter.action);
      }
      if (filter?.outcome !== undefined) {
        result = result.filter((e) => e.outcome === filter.outcome);
      }
      if (filter?.limit !== undefined) {
        result = result.slice(-filter.limit);
      }
      return Object.freeze(result);
    },

    size() {
      return entries.length;
    },

    clear() {
      entries.length = 0;
    },
  };
}
