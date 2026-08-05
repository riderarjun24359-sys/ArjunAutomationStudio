import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { CalendarEvent } from "../types.js";

export interface CreateCalendarEventInput {
  readonly id?: string;
  readonly projectId: string;
  readonly title: string;
  readonly at: Date;
  readonly kind: CalendarEvent["kind"];
  readonly relatedId?: string;
}

export interface SharedCalendarService {
  add(input: CreateCalendarEventInput): CalendarEvent;
  list(projectId: string): readonly CalendarEvent[];
  upcoming(projectId: string, after: Date, limit?: number): readonly CalendarEvent[];
  clear(): void;
}

let seq = 0;

export function createSharedCalendarService(deps: {
  events: EventBus;
}): SharedCalendarService {
  const items = new Map<string, CalendarEvent>();

  return {
    add(input) {
      seq += 1;
      const id = input.id ?? `cal-${seq}`;
      const record: CalendarEvent = {
        id,
        projectId: input.projectId,
        title: input.title.trim(),
        at: input.at,
        kind: input.kind,
        ...(input.relatedId !== undefined
          ? { relatedId: input.relatedId }
          : {}),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("unified.calendar.event", {
        projectId: record.projectId,
        eventId: id,
      });
      return record;
    },

    list(projectId) {
      return Object.freeze(
        [...items.values()]
          .filter((e) => e.projectId === projectId)
          .sort((a, b) => a.at.getTime() - b.at.getTime()),
      );
    },

    upcoming(projectId, after, limit = 20) {
      return Object.freeze(
        this.list(projectId)
          .filter((e) => e.at.getTime() >= after.getTime())
          .slice(0, limit),
      );
    },

    clear() {
      items.clear();
    },
  };
}
