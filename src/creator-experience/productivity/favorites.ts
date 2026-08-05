import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export interface FavoriteEntry {
  readonly id: string;
  readonly title: string;
  readonly kind: "project" | "asset" | "command" | "preset";
}

export interface ExperienceFavorites {
  readonly moduleId: typeof CEX_MODULE_IDS.favorites;
  list(): readonly FavoriteEntry[];
  toggle(entry: FavoriteEntry): ExperienceAction;
  isFavorite(id: string): boolean;
}

export function createExperienceFavorites(deps: {
  events: EventBus;
}): ExperienceFavorites {
  const byId = new Map<string, FavoriteEntry>();

  return {
    moduleId: CEX_MODULE_IDS.favorites,
    list() {
      return Object.freeze([...byId.values()]);
    },
    toggle(entry) {
      if (byId.has(entry.id)) {
        byId.delete(entry.id);
        deps.events.publish("creator-experience.favorite.removed", {
          id: entry.id,
        });
      } else {
        byId.set(entry.id, entry);
        deps.events.publish("creator-experience.favorite.added", {
          id: entry.id,
        });
      }
      return {
        id: `fav-${entry.id}`,
        kind: "toggle_favorite",
        label: `Favorite: ${entry.title}`,
        domain: "productivity",
        sourceModule: CEX_MODULE_IDS.favorites,
        estimatedClicksSaved: 2,
        createdAt: new Date(),
        payload: { id: entry.id, favorited: byId.has(entry.id) },
      };
    },
    isFavorite(id) {
      return byId.has(id);
    },
  };
}
