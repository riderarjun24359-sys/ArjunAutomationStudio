import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../asset-registry/asset-registry.js";

export type MetadataValue = string | number | boolean;

export interface AssetMetadataEngine {
  set(assetId: string, key: string, value: MetadataValue): void;
  get(assetId: string, key: string): MetadataValue | undefined;
  getAll(assetId: string): Readonly<Record<string, MetadataValue>>;
  remove(assetId: string, key: string): boolean;
  query(filter: {
    key: string;
    value?: MetadataValue;
  }): readonly { assetId: string; value: MetadataValue }[];
  clearAsset(assetId: string): void;
  clear(): void;
}

/**
 * Asset Metadata Engine — key/value metadata attach and query.
 */
export function createAssetMetadataEngine(deps: {
  assets: AssetRegistry;
  events: EventBus;
}): AssetMetadataEngine {
  const { assets, events } = deps;
  const store = new Map<string, Map<string, MetadataValue>>();

  function ensureAsset(assetId: string): void {
    if (!assets.has(assetId)) {
      throw new Error(`Asset not found: ${assetId}`);
    }
  }

  return {
    set(assetId, key, value) {
      ensureAsset(assetId);
      if (!key.trim()) {
        throw new Error("Metadata key must be non-empty");
      }
      let map = store.get(assetId);
      if (!map) {
        map = new Map();
        store.set(assetId, map);
      }
      map.set(key, value);
      events.publish("asset.metadata.changed", { assetId, key });
    },

    get(assetId, key) {
      return store.get(assetId)?.get(key);
    },

    getAll(assetId) {
      const map = store.get(assetId);
      if (!map) {
        return Object.freeze({});
      }
      return Object.freeze(Object.fromEntries(map.entries()));
    },

    remove(assetId, key) {
      const map = store.get(assetId);
      if (!map) {
        return false;
      }
      const removed = map.delete(key);
      if (removed) {
        events.publish("asset.metadata.changed", { assetId, key });
      }
      return removed;
    },

    query(filter) {
      const results: { assetId: string; value: MetadataValue }[] = [];
      for (const [assetId, map] of store) {
        if (!map.has(filter.key)) {
          continue;
        }
        const value = map.get(filter.key)!;
        if (filter.value !== undefined && value !== filter.value) {
          continue;
        }
        results.push({ assetId, value });
      }
      return Object.freeze(results);
    },

    clearAsset(assetId) {
      store.delete(assetId);
    },

    clear() {
      store.clear();
    },
  };
}
