import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { SharedTimelineEvent, CreativeWorkspaceKind } from "../types.js";

export interface CreateTimelineEventInput {
  readonly id?: string;
  readonly projectId: string;
  readonly title: string;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly workspaceKind?: CreativeWorkspaceKind;
  readonly milestoneId?: string;
}

export interface SharedTimelineService {
  add(input: CreateTimelineEventInput): SharedTimelineEvent;
  list(projectId: string): readonly SharedTimelineEvent[];
  inRange(
    projectId: string,
    from: Date,
    to: Date,
  ): readonly SharedTimelineEvent[];
  clear(): void;
}

let seq = 0;

export function createSharedTimelineService(deps: {
  events: EventBus;
}): SharedTimelineService {
  const items = new Map<string, SharedTimelineEvent>();

  return {
    add(input) {
      if (input.endsAt.getTime() < input.startsAt.getTime()) {
        throw new Error("Timeline event end must be >= start");
      }
      seq += 1;
      const id = input.id ?? `ste-${seq}`;
      const record: SharedTimelineEvent = {
        id,
        projectId: input.projectId,
        title: input.title.trim(),
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        ...(input.workspaceKind !== undefined
          ? { workspaceKind: input.workspaceKind }
          : {}),
        ...(input.milestoneId !== undefined
          ? { milestoneId: input.milestoneId }
          : {}),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("unified.timeline.event", {
        projectId: record.projectId,
        eventId: id,
      });
      return record;
    },

    list(projectId) {
      return Object.freeze(
        [...items.values()]
          .filter((e) => e.projectId === projectId)
          .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime()),
      );
    },

    inRange(projectId, from, to) {
      return Object.freeze(
        this.list(projectId).filter(
          (e) => e.startsAt <= to && e.endsAt >= from,
        ),
      );
    },

    clear() {
      items.clear();
    },
  };
}
