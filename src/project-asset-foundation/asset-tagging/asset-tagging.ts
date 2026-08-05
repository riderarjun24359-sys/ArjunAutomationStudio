import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../asset-registry/asset-registry.js";

export interface AssetTagging {
  add(assetId: string, tag: string): void;
  remove(assetId: string, tag: string): boolean;
  list(assetId: string): readonly string[];
  filterByTag(tag: string): readonly string[];
  filterByAllTags(tags: readonly string[]): readonly string[];
  clearAsset(assetId: string): void;
  clear(): void;
}

function normalizeTag(tag: string): string {
  const t = tag.trim().toLowerCase();
  if (!t) {
    throw new Error("Tag must be non-empty");
  }
  return t;
}

/**
 * Asset Tagging — add/remove/list/filter tags on assets.
 */
export function createAssetTagging(deps: {
  assets: AssetRegistry;
  events: EventBus;
}): AssetTagging {
  const { assets, events } = deps;
  const tagsByAsset = new Map<string, Set<string>>();

  function ensureAsset(assetId: string): void {
    if (!assets.has(assetId)) {
      throw new Error(`Asset not found: ${assetId}`);
    }
  }

  return {
    add(assetId, tag) {
      ensureAsset(assetId);
      const normalized = normalizeTag(tag);
      let set = tagsByAsset.get(assetId);
      if (!set) {
        set = new Set();
        tagsByAsset.set(assetId, set);
      }
      if (!set.has(normalized)) {
        set.add(normalized);
        events.publish("asset.tagged", { assetId, tag: normalized });
      }
    },

    remove(assetId, tag) {
      const set = tagsByAsset.get(assetId);
      if (!set) {
        return false;
      }
      const normalized = normalizeTag(tag);
      const removed = set.delete(normalized);
      if (removed) {
        events.publish("asset.untagged", { assetId, tag: normalized });
      }
      return removed;
    },

    list(assetId) {
      const set = tagsByAsset.get(assetId);
      return Object.freeze(set ? [...set].sort() : []);
    },

    filterByTag(tag) {
      const normalized = normalizeTag(tag);
      const ids: string[] = [];
      for (const [assetId, set] of tagsByAsset) {
        if (set.has(normalized)) {
          ids.push(assetId);
        }
      }
      return Object.freeze(ids);
    },

    filterByAllTags(tags) {
      const required = tags.map(normalizeTag);
      const ids: string[] = [];
      for (const [assetId, set] of tagsByAsset) {
        if (required.every((t) => set.has(t))) {
          ids.push(assetId);
        }
      }
      return Object.freeze(ids);
    },

    clearAsset(assetId) {
      tagsByAsset.delete(assetId);
    },

    clear() {
      tagsByAsset.clear();
    },
  };
}
