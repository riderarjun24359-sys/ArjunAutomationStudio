import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { NotificationLevel } from "../types.js";

export interface NotificationInput {
  readonly id?: string;
  readonly title: string;
  readonly body?: string;
  readonly level?: NotificationLevel;
  readonly source?: string;
}

export interface Notification {
  readonly id: string;
  readonly title: string;
  readonly body?: string;
  readonly level: NotificationLevel;
  readonly source?: string;
  readonly createdAt: Date;
  readonly read: boolean;
  readonly dismissed: boolean;
}

export interface NotificationCenter {
  notify(input: NotificationInput): Notification;
  dismiss(id: string): Notification;
  markRead(id: string): Notification;
  get(id: string): Notification | undefined;
  list(filter?: {
    level?: NotificationLevel;
    includeDismissed?: boolean;
  }): readonly Notification[];
  unreadCount(): number;
  clear(): void;
}

let seq = 0;

/**
 * Notification Center — in-memory notifications with Event Bus fan-out.
 */
export function createNotificationCenter(deps: {
  events: EventBus;
}): NotificationCenter {
  const { events } = deps;
  const items = new Map<string, Notification>();

  function require(id: string): Notification {
    const item = items.get(id);
    if (!item) {
      throw new Error(`Unknown notification: ${id}`);
    }
    return item;
  }

  return {
    notify(input) {
      seq += 1;
      const id = input.id ?? `notif-${seq}`;
      if (items.has(id)) {
        throw new Error(`Notification already exists: ${id}`);
      }
      const notification: Notification = {
        id,
        title: input.title,
        level: input.level ?? "info",
        createdAt: new Date(),
        read: false,
        dismissed: false,
        ...(input.body !== undefined ? { body: input.body } : {}),
        ...(input.source !== undefined ? { source: input.source } : {}),
      };
      items.set(id, Object.freeze(notification));
      events.publish("notification.added", { notificationId: id });
      return notification;
    },

    dismiss(id) {
      const item = require(id);
      const next: Notification = { ...item, dismissed: true, read: true };
      items.set(id, Object.freeze(next));
      events.publish("notification.dismissed", { notificationId: id });
      return next;
    },

    markRead(id) {
      const item = require(id);
      const next: Notification = { ...item, read: true };
      items.set(id, Object.freeze(next));
      return next;
    },

    get(id) {
      return items.get(id);
    },

    list(filter) {
      let result = [...items.values()];
      if (!filter?.includeDismissed) {
        result = result.filter((n) => !n.dismissed);
      }
      if (filter?.level) {
        result = result.filter((n) => n.level === filter.level);
      }
      result.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      return Object.freeze(result);
    },

    unreadCount() {
      return [...items.values()].filter((n) => !n.read && !n.dismissed).length;
    },

    clear() {
      items.clear();
    },
  };
}
