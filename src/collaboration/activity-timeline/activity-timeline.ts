import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export interface CollaborationActivityEntry {
  readonly id: string;
  readonly type: string;
  readonly actorId?: string;
  readonly workspaceId?: string;
  readonly contextId?: string;
  readonly summary: string;
  readonly createdAt: Date;
  readonly data?: Readonly<Record<string, unknown>>;
}

export interface RecordActivityInput {
  readonly id?: string;
  readonly type: string;
  readonly summary: string;
  readonly actorId?: string;
  readonly workspaceId?: string;
  readonly contextId?: string;
  readonly data?: Readonly<Record<string, unknown>>;
}

export interface ActivityTimeline {
  append(input: RecordActivityInput): CollaborationActivityEntry;
  list(filter?: {
    workspaceId?: string;
    contextId?: string;
    actorId?: string;
    type?: string;
    limit?: number;
  }): readonly CollaborationActivityEntry[];
  size(): number;
  clear(): void;
}

export interface ActivityTimelineDeps {
  readonly events: EventBus;
}

let seq = 0;

/**
 * Activity Timeline — append-only feed for collaboration events.
 */
export function createActivityTimeline(
  deps: ActivityTimelineDeps,
): ActivityTimeline {
  const { events } = deps;
  const entries: CollaborationActivityEntry[] = [];

  return {
    append(input) {
      seq += 1;
      const id = input.id ?? `activity-${seq}`;
      const entry: CollaborationActivityEntry = {
        id,
        type: input.type,
        summary: input.summary,
        createdAt: new Date(),
        ...(input.actorId !== undefined ? { actorId: input.actorId } : {}),
        ...(input.workspaceId !== undefined
          ? { workspaceId: input.workspaceId }
          : {}),
        ...(input.contextId !== undefined
          ? { contextId: input.contextId }
          : {}),
        ...(input.data !== undefined ? { data: input.data } : {}),
      };
      entries.push(Object.freeze(entry));
      events.publish("collaboration.activity.appended", {
        activityId: id,
        type: input.type,
      });
      return entry;
    },

    list(filter) {
      let result = [...entries];
      if (filter?.workspaceId !== undefined) {
        result = result.filter((e) => e.workspaceId === filter.workspaceId);
      }
      if (filter?.contextId !== undefined) {
        result = result.filter((e) => e.contextId === filter.contextId);
      }
      if (filter?.actorId !== undefined) {
        result = result.filter((e) => e.actorId === filter.actorId);
      }
      if (filter?.type !== undefined) {
        result = result.filter((e) => e.type === filter.type);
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
