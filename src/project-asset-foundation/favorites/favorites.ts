import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../asset-registry/asset-registry.js";
import type { FavoriteEntry } from "../types.js";

export interface Favorites {
  add(actorId: string, assetId: string): FavoriteEntry;
  remove(actorId: string, assetId: string): boolean;
  list(actorId: string): readonly FavoriteEntry[];
  has(actorId: string, assetId: string): boolean;
  clearActor(actorId: string): void;
  clear(): void;
}

/**
 * Favorites — actor-scoped favorite assets (actor id string; no auth).
 */
export function createFavorites(deps: {
  assets: AssetRegistry;
  events: EventBus;
}): Favorites {
  const { assets, events } = deps;
  const byActor = new Map<string, Map<string, FavoriteEntry>>();

  return {
    add(actorId, assetId) {
      if (!actorId.trim()) {
        throw new Error("actorId must be non-empty");
      }
      if (!assets.has(assetId)) {
        throw new Error(`Asset not found: ${assetId}`);
      }
      let map = byActor.get(actorId);
      if (!map) {
        map = new Map();
        byActor.set(actorId, map);
      }
      const existing = map.get(assetId);
      if (existing) {
        return existing;
      }
      const entry: FavoriteEntry = Object.freeze({
        actorId,
        assetId,
        addedAt: new Date(),
      });
      map.set(assetId, entry);
      events.publish("favorite.added", { actorId, assetId });
      return entry;
    },

    remove(actorId, assetId) {
      const map = byActor.get(actorId);
      if (!map) {
        return false;
      }
      const removed = map.delete(assetId);
      if (removed) {
        events.publish("favorite.removed", { actorId, assetId });
      }
      return removed;
    },

    list(actorId) {
      const map = byActor.get(actorId);
      return Object.freeze(map ? [...map.values()] : []);
    },

    has(actorId, assetId) {
      return byActor.get(actorId)?.has(assetId) ?? false;
    },

    clearActor(actorId) {
      byActor.delete(actorId);
    },

    clear() {
      byActor.clear();
    },
  };
}
