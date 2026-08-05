import type { ProjectAssetFoundation } from "../../project-asset-foundation/foundation.js";
import type { AssetRecord } from "../../project-asset-foundation/types.js";

export interface GlobalAssetBrowserQuery {
  readonly projectId: string;
  readonly text?: string;
  readonly tags?: readonly string[];
  readonly kind?: AssetRecord["kind"];
  readonly limit?: number;
}

export interface GlobalAssetBrowser {
  browse(query: GlobalAssetBrowserQuery): readonly AssetRecord[];
}

export function createGlobalAssetBrowser(deps: {
  foundation: ProjectAssetFoundation;
}): GlobalAssetBrowser {
  return {
    browse(query) {
      const limit = query.limit ?? 100;
      let hits = [
        ...deps.foundation.assets.list({
          projectId: query.projectId,
          ...(query.kind !== undefined ? { kind: query.kind } : {}),
        }),
      ].filter((a) => a.status !== "archived");

      if (query.text?.trim()) {
        const q = query.text.trim().toLowerCase();
        const searchHits = new Set(
          deps.foundation.search
            .search({ text: q, projectId: query.projectId })
            .map((h) => h.assetId),
        );
        hits = hits.filter(
          (a) => searchHits.has(a.id) || a.name.toLowerCase().includes(q),
        );
      }

      if (query.tags && query.tags.length > 0) {
        hits = hits.filter((a) => {
          const tags = deps.foundation.tags.list(a.id);
          return query.tags!.every((t) => tags.includes(t));
        });
      }

      return Object.freeze(hits.slice(0, limit));
    },
  };
}
