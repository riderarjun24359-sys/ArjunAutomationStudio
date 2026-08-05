import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ActivityKind } from "../types.js";

export interface ActivityInput {
  readonly id?: string;
  readonly kind: ActivityKind;
  readonly summary: string;
  readonly workspaceId?: string;
  readonly details?: Readonly<Record<string, string>>;
}

export interface ActivityEntry {
  readonly id: string;
  readonly kind: ActivityKind;
  readonly summary: string;
  readonly workspaceId?: string;
  readonly details?: Readonly<Record<string, string>>;
  readonly recordedAt: Date;
}

export interface ActivityCenter {
  record(input: ActivityInput): ActivityEntry;
  get(id: string): ActivityEntry | undefined;
  list(filter?: {
    kind?: ActivityKind;
    workspaceId?: string;
    limit?: number;
  }): readonly ActivityEntry[];
  clear(): void;
}

let seq = 0;

/**
 * Activity Center — in-memory activity log with Event Bus fan-out.
 */
export function createActivityCenter(deps: {
  events: EventBus;
}): ActivityCenter {
  const { events } = deps;
  const items: ActivityEntry[] = [];
  const byId = new Map<string, ActivityEntry>();

  return {
    record(input) {
      seq += 1;
      const id = input.id ?? `activity-${seq}`;
      if (byId.has(id)) {
        throw new Error(`Activity already exists: ${id}`);
      }
      const entry: ActivityEntry = {
        id,
        kind: input.kind,
        summary: input.summary,
        recordedAt: new Date(),
        ...(input.workspaceId !== undefined
          ? { workspaceId: input.workspaceId }
          : {}),
        ...(input.details !== undefined ? { details: input.details } : {}),
      };
      const frozen = Object.freeze(entry);
      items.push(frozen);
      byId.set(id, frozen);
      events.publish("activity.recorded", { activityId: id });
      return frozen;
    },

    get(id) {
      return byId.get(id);
    },

    list(filter) {
      let result = [...items];
      if (filter?.kind) {
        result = result.filter((a) => a.kind === filter.kind);
      }
      if (filter?.workspaceId) {
        result = result.filter((a) => a.workspaceId === filter.workspaceId);
      }
      result.sort((a, b) => b.recordedAt.getTime() - a.recordedAt.getTime());
      const limit = filter?.limit ?? result.length;
      return Object.freeze(result.slice(0, Math.max(0, limit)));
    },

    clear() {
      items.length = 0;
      byId.clear();
    },
  };
}
