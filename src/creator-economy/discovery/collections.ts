export interface EconomyCollection {
  readonly id: string;
  readonly title: string;
  readonly creatorId?: string;
  readonly listingIds: readonly string[];
  readonly featured: boolean;
  readonly createdAt: Date;
}

export interface EconomyCollectionService {
  create(input: {
    id?: string;
    title: string;
    creatorId?: string;
    featured?: boolean;
  }): EconomyCollection;
  addListing(collectionId: string, listingId: string): EconomyCollection;
  list(filter?: { creatorId?: string; featured?: boolean }): readonly EconomyCollection[];
  get(id: string): EconomyCollection | undefined;
  clear(): void;
}

let seq = 0;

export function createEconomyCollectionService(): EconomyCollectionService {
  const items = new Map<string, EconomyCollection>();

  return {
    create(input) {
      seq += 1;
      const id = input.id ?? `ecol-${seq}`;
      const record: EconomyCollection = {
        id,
        title: input.title.trim(),
        listingIds: Object.freeze([]),
        featured: input.featured ?? false,
        createdAt: new Date(),
        ...(input.creatorId !== undefined ? { creatorId: input.creatorId } : {}),
      };
      items.set(id, Object.freeze(record));
      return record;
    },

    addListing(collectionId, listingId) {
      const existing = items.get(collectionId);
      if (!existing) throw new Error(`Unknown collection: ${collectionId}`);
      const listingIds = Object.freeze([
        ...new Set([...existing.listingIds, listingId]),
      ]);
      const next = Object.freeze({ ...existing, listingIds });
      items.set(collectionId, next);
      return next;
    },

    list(filter) {
      let result = [...items.values()];
      if (filter?.creatorId) {
        result = result.filter((c) => c.creatorId === filter.creatorId);
      }
      if (filter?.featured !== undefined) {
        result = result.filter((c) => c.featured === filter.featured);
      }
      return Object.freeze(result);
    },

    get(id) {
      return items.get(id);
    },

    clear() {
      items.clear();
    },
  };
}
