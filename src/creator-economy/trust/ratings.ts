import type { ReviewRecord } from "../types.js";

export interface RatingSummary {
  readonly average: number;
  readonly count: number;
  readonly distribution: Readonly<Record<number, number>>;
}

export interface RatingsService {
  summaryForListing(listingId: string): RatingSummary;
  summaryForCreator(creatorId: string): RatingSummary;
  ingestReviews(reviews: readonly ReviewRecord[]): void;
  clear(): void;
}

function summarize(reviews: readonly ReviewRecord[]): RatingSummary {
  const distribution: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  if (reviews.length === 0) {
    return { average: 0, count: 0, distribution: Object.freeze(distribution) };
  }
  let sum = 0;
  for (const r of reviews) {
    const star = Math.min(5, Math.max(1, Math.round(r.rating)));
    distribution[star] = (distribution[star] ?? 0) + 1;
    sum += r.rating;
  }
  return {
    average: Math.round((sum / reviews.length) * 100) / 100,
    count: reviews.length,
    distribution: Object.freeze(distribution),
  };
}

export function createRatingsService(): RatingsService {
  let cache: readonly ReviewRecord[] = [];

  return {
    ingestReviews(reviews) {
      cache = Object.freeze([...reviews]);
    },

    summaryForListing(listingId) {
      return summarize(cache.filter((r) => r.listingId === listingId));
    },

    summaryForCreator(creatorId) {
      return summarize(cache.filter((r) => r.creatorId === creatorId));
    },

    clear() {
      cache = [];
    },
  };
}
