import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export interface RecentWorkItem {
  readonly id: string;
  readonly title: string;
  readonly kind: "project" | "asset" | "workspace";
  readonly openedAt: Date;
}

export interface RecentWorkHub {
  readonly moduleId: typeof CEX_MODULE_IDS.recentWorkHub;
  record(item: Omit<RecentWorkItem, "openedAt"> & { openedAt?: Date }): void;
  list(limit?: number): readonly RecentWorkItem[];
  open(id: string): ExperienceAction | undefined;
  clear(): void;
}

export function createRecentWorkHub(deps: {
  events: EventBus;
}): RecentWorkHub {
  const items: RecentWorkItem[] = [];

  return {
    moduleId: CEX_MODULE_IDS.recentWorkHub,
    record(item) {
      const entry: RecentWorkItem = {
        ...item,
        openedAt: item.openedAt ?? new Date(),
      };
      const idx = items.findIndex((i) => i.id === entry.id);
      if (idx >= 0) items.splice(idx, 1);
      items.unshift(entry);
      if (items.length > 50) items.length = 50;
      deps.events.publish("creator-experience.recent.recorded", { id: entry.id });
    },
    list(limit = 10) {
      return Object.freeze(items.slice(0, limit));
    },
    open(id) {
      const item = items.find((i) => i.id === id);
      if (!item) return undefined;
      this.record(item);
      deps.events.publish("creator-experience.recent.opened", { id });
      return {
        id: `recent-${id}`,
        kind: "open_recent",
        label: `Open recent: ${item.title}`,
        domain: "productivity",
        sourceModule: CEX_MODULE_IDS.recentWorkHub,
        estimatedClicksSaved: 3,
        createdAt: new Date(),
        payload: { id, kind: item.kind },
      };
    },
    clear() {
      items.length = 0;
    },
  };
}
