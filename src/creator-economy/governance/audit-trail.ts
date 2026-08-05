import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AuditEvent } from "../types.js";

export interface EconomyAuditTrail {
  record(input: {
    id?: string;
    action: string;
    actorId: string;
    targetKind: string;
    targetId: string;
    outcome: string;
    data?: Readonly<Record<string, unknown>>;
  }): AuditEvent;
  list(filter?: {
    actorId?: string;
    targetKind?: string;
    limit?: number;
  }): readonly AuditEvent[];
  clear(): void;
}

let seq = 0;

export function createEconomyAuditTrail(deps: {
  events: EventBus;
}): EconomyAuditTrail {
  const events: AuditEvent[] = [];

  return {
    record(input) {
      seq += 1;
      const id = input.id ?? `aud-${seq}`;
      const record: AuditEvent = {
        id,
        action: input.action,
        actorId: input.actorId,
        targetKind: input.targetKind,
        targetId: input.targetId,
        outcome: input.outcome,
        createdAt: new Date(),
        ...(input.data !== undefined ? { data: input.data } : {}),
      };
      events.push(Object.freeze(record));
      deps.events.publish("creator-economy.audit.recorded", {
        auditId: id,
        action: input.action,
        actorId: input.actorId,
        outcome: input.outcome,
      });
      return record;
    },

    list(filter) {
      let result = [...events];
      if (filter?.actorId) {
        result = result.filter((e) => e.actorId === filter.actorId);
      }
      if (filter?.targetKind) {
        result = result.filter((e) => e.targetKind === filter.targetKind);
      }
      if (filter?.limit !== undefined) {
        result = result.slice(-filter.limit);
      }
      return Object.freeze(result);
    },

    clear() {
      events.length = 0;
    },
  };
}
