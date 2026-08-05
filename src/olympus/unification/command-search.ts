import type { AssetSearchIndex, AssetSearchQuery } from "../../project-asset-foundation/asset-search-index/asset-search-index.js";
import type { CommandPalette } from "../../workspace/command-palette/command-palette.js";
import type { GlobalNavigation } from "../../workspace/global-navigation/global-navigation.js";

export type UnifiedSearchKind = "command" | "asset" | "navigation";

export interface UnifiedSearchHit {
  readonly kind: UnifiedSearchKind;
  readonly id: string;
  readonly title: string;
  readonly score: number;
  readonly source: string;
}

export interface UnifiedSearchQuery {
  readonly text: string;
  readonly kinds?: readonly UnifiedSearchKind[];
  readonly limit?: number;
  readonly assetFilter?: Omit<AssetSearchQuery, "text">;
}

/**
 * 2. Unified Search — single facade over commands, assets, and navigation IA.
 * Does not create a second search engine; composes existing indexes.
 */
export interface UnifiedSearch {
  search(query: UnifiedSearchQuery): readonly UnifiedSearchHit[];
}

export function createUnifiedSearch(deps: {
  commands: CommandPalette;
  navigation: GlobalNavigation;
  assets?: AssetSearchIndex;
}): UnifiedSearch {
  const { commands, navigation, assets } = deps;

  return {
    search(query) {
      const text = query.text.trim();
      const kinds = new Set(
        query.kinds ?? (["command", "asset", "navigation"] as UnifiedSearchKind[]),
      );
      const limit = query.limit ?? 25;
      const hits: UnifiedSearchHit[] = [];

      if (kinds.has("command")) {
        for (const match of commands.filter(text, limit)) {
          hits.push({
            kind: "command",
            id: match.command.id,
            title: match.command.title,
            score: match.score,
            source: "workspace.command-palette",
          });
        }
      }

      if (kinds.has("navigation")) {
        const q = text.toLowerCase();
        for (const node of navigation.listNodes()) {
          const label = node.label ?? node.id;
          const hay = `${node.id} ${label}`.toLowerCase();
          if (!q || hay.includes(q)) {
            hits.push({
              kind: "navigation",
              id: node.id,
              title: label,
              score: !q ? 1 : hay.startsWith(q) ? 80 : 50,
              source: "workspace.global-navigation",
            });
          }
        }
      }

      if (kinds.has("asset") && assets) {
        for (const hit of assets.search({
          text,
          ...(query.assetFilter ?? {}),
        })) {
          hits.push({
            kind: "asset",
            id: hit.assetId,
            title: hit.name,
            score: hit.score,
            source: "project-asset.search",
          });
        }
      }

      hits.sort((a, b) => b.score - a.score);
      return Object.freeze(hits.slice(0, limit));
    },
  };
}
