import type { AssetMetadataEngine } from "../asset-metadata-engine/asset-metadata-engine.js";
import type { AssetRegistry } from "../asset-registry/asset-registry.js";
import type { AssetTagging } from "../asset-tagging/asset-tagging.js";
import type { AssetKind, AssetStatus } from "../types.js";

export interface AssetSearchHit {
  readonly assetId: string;
  readonly score: number;
  readonly name: string;
}

export interface AssetSearchQuery {
  readonly text?: string;
  readonly tags?: readonly string[];
  readonly projectId?: string;
  readonly kind?: AssetKind;
  readonly status?: AssetStatus;
  readonly metadata?: Readonly<Record<string, string | number | boolean>>;
}

export interface AssetSearchIndex {
  /** Rebuild the entire in-memory index from registries */
  rebuild(): void;
  /** Index / re-index a single asset */
  indexAsset(assetId: string): void;
  removeAsset(assetId: string): void;
  search(query: AssetSearchQuery): readonly AssetSearchHit[];
  size(): number;
  clear(): void;
}

interface IndexedAsset {
  assetId: string;
  name: string;
  projectId: string;
  kind: AssetKind;
  status: AssetStatus;
  tokens: Set<string>;
  tags: Set<string>;
  metadata: Record<string, string | number | boolean>;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9_-]+/i)
    .map((t) => t.trim())
    .filter(Boolean);
}

/**
 * Asset Search Index — simple in-memory index over name/tags/metadata.
 */
export function createAssetSearchIndex(deps: {
  assets: AssetRegistry;
  tags: AssetTagging;
  metadata: AssetMetadataEngine;
}): AssetSearchIndex {
  const { assets, tags, metadata } = deps;
  const index = new Map<string, IndexedAsset>();

  function buildEntry(assetId: string): IndexedAsset | undefined {
    const asset = assets.get(assetId);
    if (!asset) {
      return undefined;
    }
    const tagList = tags.list(assetId);
    const meta = metadata.getAll(assetId);
    const tokens = new Set<string>([
      ...tokenize(asset.name),
      ...tagList.flatMap((t) => tokenize(t)),
      ...Object.entries(meta).flatMap(([k, v]) => [
        ...tokenize(k),
        ...tokenize(String(v)),
      ]),
    ]);
    return {
      assetId,
      name: asset.name,
      projectId: asset.projectId,
      kind: asset.kind,
      status: asset.status,
      tokens,
      tags: new Set(tagList),
      metadata: { ...meta },
    };
  }

  return {
    rebuild() {
      index.clear();
      for (const asset of assets.list()) {
        const entry = buildEntry(asset.id);
        if (entry) {
          index.set(asset.id, entry);
        }
      }
    },

    indexAsset(assetId) {
      const entry = buildEntry(assetId);
      if (!entry) {
        index.delete(assetId);
        return;
      }
      index.set(assetId, entry);
    },

    removeAsset(assetId) {
      index.delete(assetId);
    },

    search(query) {
      const textTokens = query.text ? tokenize(query.text) : [];
      const requiredTags = (query.tags ?? []).map((t) => t.trim().toLowerCase());
      const hits: AssetSearchHit[] = [];

      for (const entry of index.values()) {
        if (query.projectId && entry.projectId !== query.projectId) {
          continue;
        }
        if (query.kind && entry.kind !== query.kind) {
          continue;
        }
        if (query.status && entry.status !== query.status) {
          continue;
        }
        if (requiredTags.length > 0) {
          if (!requiredTags.every((t) => entry.tags.has(t))) {
            continue;
          }
        }
        if (query.metadata) {
          let metaOk = true;
          for (const [k, v] of Object.entries(query.metadata)) {
            if (entry.metadata[k] !== v) {
              metaOk = false;
              break;
            }
          }
          if (!metaOk) {
            continue;
          }
        }

        let score = 1;
        if (textTokens.length > 0) {
          let matched = 0;
          for (const token of textTokens) {
            if (entry.tokens.has(token) || entry.name.toLowerCase().includes(token)) {
              matched += 1;
            }
          }
          if (matched === 0) {
            continue;
          }
          score = matched / textTokens.length;
        }

        hits.push({ assetId: entry.assetId, score, name: entry.name });
      }

      hits.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
      return Object.freeze(hits);
    },

    size() {
      return index.size;
    },

    clear() {
      index.clear();
    },
  };
}
