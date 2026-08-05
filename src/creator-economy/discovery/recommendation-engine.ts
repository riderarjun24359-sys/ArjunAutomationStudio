import type { CatalogListing } from "../types.js";
import type { CatalogService } from "../marketplace/catalog-base.js";
import type { ReviewService } from "../trust/reviews.js";

export interface RecommendationEngine {
  forBuyer(buyerActorId: string, limit?: number): readonly CatalogListing[];
  similarToListing(listingId: string, limit?: number): readonly CatalogListing[];
}

export function createRecommendationEngine(deps: {
  catalogs: readonly CatalogService[];
  reviews: ReviewService;
}): RecommendationEngine {
  function allPublished(): CatalogListing[] {
    return deps.catalogs.flatMap((c) => [...c.list({ status: "published" })]);
  }

  return {
    forBuyer(buyerActorId, limit = 10) {
      const reviewed = new Set(
        deps.reviews
          .all()
          .filter((r) => r.reviewerActorId === buyerActorId)
          .map((r) => r.listingId),
      );
      const tagAffinity = new Map<string, number>();
      for (const listing of allPublished()) {
        if (!reviewed.has(listing.id)) continue;
        for (const tag of listing.tags) {
          tagAffinity.set(tag, (tagAffinity.get(tag) ?? 0) + 1);
        }
      }

      const scored = allPublished()
        .filter((l) => !reviewed.has(l.id))
        .map((l) => {
          let score = 0;
          for (const tag of l.tags) score += tagAffinity.get(tag) ?? 0;
          return { listing: l, score };
        })
        .sort((a, b) => b.score - a.score || b.listing.priceMinor - a.listing.priceMinor);

      return Object.freeze(scored.slice(0, limit).map((s) => s.listing));
    },

    similarToListing(listingId, limit = 10) {
      const all = allPublished();
      const seed = all.find((l) => l.id === listingId);
      if (!seed) return Object.freeze([]);
      const seedTags = new Set(seed.tags);
      const scored = all
        .filter((l) => l.id !== listingId)
        .map((l) => {
          let score = 0;
          for (const tag of l.tags) if (seedTags.has(tag)) score += 1;
          if (l.categoryId && l.categoryId === seed.categoryId) score += 2;
          if (l.creatorId === seed.creatorId) score += 1;
          return { listing: l, score };
        })
        .filter((s) => s.score > 0)
        .sort((a, b) => b.score - a.score);

      return Object.freeze(scored.slice(0, limit).map((s) => s.listing));
    },
  };
}
