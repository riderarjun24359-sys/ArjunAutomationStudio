import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../asset-registry/asset-registry.js";
import type { CollectionRecord } from "../types.js";

export interface CreateCollectionInput {
  readonly id: string;
  readonly name: string;
  /** Actor or workspace scope id */
  readonly scopeId: string;
  readonly description?: string;
}

export interface Collections {
  create(input: CreateCollectionInput): CollectionRecord;
  get(id: string): CollectionRecord | undefined;
  listByScope(scopeId: string): readonly CollectionRecord[];
  addAsset(collectionId: string, assetId: string): CollectionRecord;
  removeAsset(collectionId: string, assetId: string): CollectionRecord;
  rename(collectionId: string, name: string): CollectionRecord;
  has(id: string): boolean;
  clear(): void;
}

/**
 * Collections — scope-scoped named groups of assets.
 */
export function createCollections(deps: {
  assets: AssetRegistry;
  events: EventBus;
}): Collections {
  const { assets, events } = deps;
  const collections = new Map<string, CollectionRecord>();

  return {
    create(input) {
      if (collections.has(input.id)) {
        throw new Error(`Collection already exists: ${input.id}`);
      }
      if (!input.scopeId.trim()) {
        throw new Error("scopeId must be non-empty");
      }
      const now = new Date();
      const record: CollectionRecord = Object.freeze({
        id: input.id,
        name: input.name,
        scopeId: input.scopeId,
        assetIds: Object.freeze([] as string[]),
        createdAt: now,
        updatedAt: now,
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
      });
      collections.set(record.id, record);
      events.publish("collection.created", { collectionId: record.id });
      return record;
    },

    get(id) {
      return collections.get(id);
    },

    listByScope(scopeId) {
      return Object.freeze(
        [...collections.values()].filter((c) => c.scopeId === scopeId),
      );
    },

    addAsset(collectionId, assetId) {
      const existing = collections.get(collectionId);
      if (!existing) {
        throw new Error(`Collection not found: ${collectionId}`);
      }
      if (!assets.has(assetId)) {
        throw new Error(`Asset not found: ${assetId}`);
      }
      if (existing.assetIds.includes(assetId)) {
        return existing;
      }
      const next: CollectionRecord = Object.freeze({
        ...existing,
        assetIds: Object.freeze([...existing.assetIds, assetId]),
        updatedAt: new Date(),
      });
      collections.set(collectionId, next);
      events.publish("collection.item.added", { collectionId, assetId });
      return next;
    },

    removeAsset(collectionId, assetId) {
      const existing = collections.get(collectionId);
      if (!existing) {
        throw new Error(`Collection not found: ${collectionId}`);
      }
      const next: CollectionRecord = Object.freeze({
        ...existing,
        assetIds: Object.freeze(
          existing.assetIds.filter((id) => id !== assetId),
        ),
        updatedAt: new Date(),
      });
      collections.set(collectionId, next);
      events.publish("collection.item.removed", { collectionId, assetId });
      return next;
    },

    rename(collectionId, name) {
      const existing = collections.get(collectionId);
      if (!existing) {
        throw new Error(`Collection not found: ${collectionId}`);
      }
      const next = Object.freeze({
        ...existing,
        name,
        updatedAt: new Date(),
      });
      collections.set(collectionId, next);
      return next;
    },

    has(id) {
      return collections.has(id);
    },

    clear() {
      collections.clear();
    },
  };
}
