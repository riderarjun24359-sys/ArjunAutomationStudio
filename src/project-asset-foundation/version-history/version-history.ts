import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AssetRegistry } from "../asset-registry/asset-registry.js";
import type { AssetVersionRecord } from "../types.js";

export interface RecordVersionInput {
  readonly assetId: string;
  readonly label?: string;
  readonly note?: string;
  readonly createdBy?: string;
  /** Optional stable id; auto-generated when omitted */
  readonly id?: string;
}

export interface VersionHistory {
  record(input: RecordVersionInput): AssetVersionRecord;
  list(assetId: string): readonly AssetVersionRecord[];
  get(versionId: string): AssetVersionRecord | undefined;
  latest(assetId: string): AssetVersionRecord | undefined;
  clearAsset(assetId: string): void;
  clear(): void;
}

/**
 * Version History — revision chain per asset (no binary diffing).
 */
export function createVersionHistory(deps: {
  assets: AssetRegistry;
  events: EventBus;
}): VersionHistory {
  const { assets, events } = deps;
  const byAsset = new Map<string, AssetVersionRecord[]>();
  const byId = new Map<string, AssetVersionRecord>();
  let seq = 0;

  return {
    record(input) {
      if (!assets.has(input.assetId)) {
        throw new Error(`Asset not found: ${input.assetId}`);
      }
      const chain = byAsset.get(input.assetId) ?? [];
      const revision = chain.length + 1;
      const id = input.id ?? `ver_${input.assetId}_${revision}_${++seq}`;
      if (byId.has(id)) {
        throw new Error(`Version already exists: ${id}`);
      }
      const record: AssetVersionRecord = Object.freeze({
        id,
        assetId: input.assetId,
        revision,
        createdAt: new Date(),
        ...(input.label !== undefined ? { label: input.label } : {}),
        ...(input.note !== undefined ? { note: input.note } : {}),
        ...(input.createdBy !== undefined
          ? { createdBy: input.createdBy }
          : {}),
      });
      chain.push(record);
      byAsset.set(input.assetId, chain);
      byId.set(id, record);
      events.publish("asset.version.recorded", {
        assetId: input.assetId,
        versionId: id,
        revision,
      });
      return record;
    },

    list(assetId) {
      return Object.freeze([...(byAsset.get(assetId) ?? [])]);
    },

    get(versionId) {
      return byId.get(versionId);
    },

    latest(assetId) {
      const chain = byAsset.get(assetId);
      if (!chain || chain.length === 0) {
        return undefined;
      }
      return chain[chain.length - 1];
    },

    clearAsset(assetId) {
      const chain = byAsset.get(assetId);
      if (chain) {
        for (const v of chain) {
          byId.delete(v.id);
        }
      }
      byAsset.delete(assetId);
    },

    clear() {
      byAsset.clear();
      byId.clear();
    },
  };
}
