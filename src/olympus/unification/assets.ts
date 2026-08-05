import type { AssetRegistry } from "../../project-asset-foundation/asset-registry/asset-registry.js";
import type { AssetSearchIndex } from "../../project-asset-foundation/asset-search-index/asset-search-index.js";
import type { Favorites } from "../../project-asset-foundation/favorites/favorites.js";
import type { RecentFiles } from "../../project-asset-foundation/recent-files/recent-files.js";

/**
 * 8. Unified Asset Experience — compose search + recent + favorites + registry.
 */
export interface UnifiedAssets {
  readonly registry: AssetRegistry;
  readonly search: AssetSearchIndex;
  readonly recent: RecentFiles;
  readonly favorites: Favorites;
  searchAssets: AssetSearchIndex["search"];
  listRecent: RecentFiles["list"];
  listFavorites: Favorites["list"];
}

export function createUnifiedAssets(deps: {
  registry: AssetRegistry;
  search: AssetSearchIndex;
  recent: RecentFiles;
  favorites: Favorites;
}): UnifiedAssets {
  const { registry, search, recent, favorites } = deps;
  return {
    registry,
    search,
    recent,
    favorites,
    searchAssets: (q) => search.search(q),
    listRecent: (actorId, limit) => recent.list(actorId, limit),
    listFavorites: (actorId) => favorites.list(actorId),
  };
}
