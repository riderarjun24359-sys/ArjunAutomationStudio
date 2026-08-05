import type { PolicyRecord } from "../types.js";

export interface MarketplacePolicies {
  upsert(input: {
    id?: string;
    key: string;
    title: string;
    body: string;
    active?: boolean;
  }): PolicyRecord;
  getByKey(key: string): PolicyRecord | undefined;
  listActive(): readonly PolicyRecord[];
  deactivate(key: string): PolicyRecord;
  clear(): void;
}

let seq = 0;

export function createMarketplacePolicies(): MarketplacePolicies {
  const byKey = new Map<string, PolicyRecord>();

  return {
    upsert(input) {
      const existing = byKey.get(input.key);
      seq += 1;
      const record: PolicyRecord = {
        id: input.id ?? existing?.id ?? `pol-${seq}`,
        key: input.key,
        title: input.title.trim(),
        body: input.body.trim(),
        version: (existing?.version ?? 0) + 1,
        active: input.active ?? true,
        updatedAt: new Date(),
      };
      byKey.set(input.key, Object.freeze(record));
      return record;
    },

    getByKey(key) {
      return byKey.get(key);
    },

    listActive() {
      return Object.freeze(
        [...byKey.values()].filter((p) => p.active),
      );
    },

    deactivate(key) {
      const existing = byKey.get(key);
      if (!existing) throw new Error(`Unknown policy: ${key}`);
      const next = Object.freeze({
        ...existing,
        active: false,
        updatedAt: new Date(),
      });
      byKey.set(key, next);
      return next;
    },

    clear() {
      byKey.clear();
    },
  };
}
