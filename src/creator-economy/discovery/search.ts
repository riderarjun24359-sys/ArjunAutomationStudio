import type { CatalogListing } from "../types.js";
import type { CatalogService } from "../marketplace/catalog-base.js";
import type { CreatorProfileRecord } from "../types.js";
import type { CreatorProfileService } from "../identity/creator-profile.js";

export interface EconomySearchHit {
  readonly kind: "listing" | "creator";
  readonly id: string;
  readonly title: string;
  readonly score: number;
}

export interface EconomySearch {
  search(query: {
    text: string;
    kind?: "listing" | "creator" | "all";
    limit?: number;
  }): readonly EconomySearchHit[];
}

function scoreText(hay: string, needle: string): number {
  const h = hay.toLowerCase();
  const n = needle.toLowerCase();
  if (!n) return 0;
  if (h === n) return 100;
  if (h.startsWith(n)) return 80;
  if (h.includes(n)) return 50;
  return 0;
}

export function createEconomySearch(deps: {
  profiles: CreatorProfileService;
  catalogs: readonly CatalogService[];
}): EconomySearch {
  return {
    search(query) {
      const text = query.text.trim();
      const limit = query.limit ?? 25;
      const kind = query.kind ?? "all";
      const hits: EconomySearchHit[] = [];

      if (kind === "all" || kind === "creator") {
        for (const p of deps.profiles.list() as readonly CreatorProfileRecord[]) {
          const score = Math.max(
            scoreText(p.handle, text),
            scoreText(p.displayName, text),
            scoreText(p.skills.join(" "), text),
          );
          if (score > 0) {
            hits.push({
              kind: "creator",
              id: p.id,
              title: p.displayName,
              score,
            });
          }
        }
      }

      if (kind === "all" || kind === "listing") {
        for (const catalog of deps.catalogs) {
          for (const listing of catalog.list({
            status: "published",
          }) as readonly CatalogListing[]) {
            const score = Math.max(
              scoreText(listing.title, text),
              scoreText(listing.tags.join(" "), text),
              scoreText(listing.description ?? "", text),
            );
            if (score > 0) {
              hits.push({
                kind: "listing",
                id: listing.id,
                title: listing.title,
                score,
              });
            }
          }
        }
      }

      return Object.freeze(
        hits.sort((a, b) => b.score - a.score).slice(0, limit),
      );
    },
  };
}
