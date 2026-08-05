import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../asset-registry/asset-registry.js";
import type { RecentFileEntry } from "../types.js";

export interface RecentFiles {
  touch(actorId: string, assetId: string): RecentFileEntry;
  list(actorId: string, limit?: number): readonly RecentFileEntry[];
  clearActor(actorId: string): void;
  clear(): void;
}

/**
 * Recent Files — actor-scoped MRU tracking (actor id string; no auth).
 */
export function createRecentFiles(deps: {
  assets: AssetRegistry;
  events: EventBus;
  maxPerActor?: number;
}): RecentFiles {
  const { assets, events } = deps;
  const maxPerActor = deps.maxPerActor ?? 50;
  const byActor = new Map<string, RecentFileEntry[]>();

  return {
    touch(actorId, assetId) {
      if (!actorId.trim()) {
        throw new Error("actorId must be non-empty");
      }
      if (!assets.has(assetId)) {
        throw new Error(`Asset not found: ${assetId}`);
      }
      const entry: RecentFileEntry = Object.freeze({
        actorId,
        assetId,
        touchedAt: new Date(),
      });
      const list = (byActor.get(actorId) ?? []).filter(
        (e) => e.assetId !== assetId,
      );
      list.unshift(entry);
      byActor.set(actorId, list.slice(0, maxPerActor));
      events.publish("recent.touched", { actorId, assetId });
      return entry;
    },

    list(actorId, limit) {
      const list = byActor.get(actorId) ?? [];
      const capped =
        limit !== undefined ? list.slice(0, Math.max(0, limit)) : list;
      return Object.freeze([...capped]);
    },

    clearActor(actorId) {
      byActor.delete(actorId);
    },

    clear() {
      byActor.clear();
    },
  };
}
