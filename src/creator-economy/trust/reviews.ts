import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ReviewRecord } from "../types.js";
import type { CatalogService } from "../marketplace/catalog-base.js";
import type { RatingsService } from "./ratings.js";

export interface ReviewService {
  add(input: {
    id?: string;
    listingId: string;
    reviewerActorId: string;
    rating: number;
    body?: string;
    catalog: CatalogService;
  }): ReviewRecord;
  listForListing(listingId: string): readonly ReviewRecord[];
  listForCreator(creatorId: string): readonly ReviewRecord[];
  all(): readonly ReviewRecord[];
  clear(): void;
}

let seq = 0;

export function createReviewService(deps: {
  events: EventBus;
  ratings: RatingsService;
}): ReviewService {
  const items = new Map<string, ReviewRecord>();

  function syncRatings(): void {
    deps.ratings.ingestReviews([...items.values()]);
  }

  return {
    add(input) {
      const listing = input.catalog.get(input.listingId);
      if (!listing || listing.status !== "published") {
        throw new Error(`Cannot review unpublished listing: ${input.listingId}`);
      }
      if (input.rating < 1 || input.rating > 5) {
        throw new Error("Rating must be between 1 and 5");
      }
      seq += 1;
      const id = input.id ?? `rev-${seq}`;
      const record: ReviewRecord = {
        id,
        listingId: input.listingId,
        creatorId: listing.creatorId,
        reviewerActorId: input.reviewerActorId,
        rating: input.rating,
        createdAt: new Date(),
        ...(input.body !== undefined ? { body: input.body } : {}),
      };
      items.set(id, Object.freeze(record));
      syncRatings();
      deps.events.publish("creator-economy.review.added", {
        reviewId: id,
        listingId: input.listingId,
        creatorId: listing.creatorId,
        rating: input.rating,
      });
      return record;
    },

    listForListing(listingId) {
      return Object.freeze(
        [...items.values()].filter((r) => r.listingId === listingId),
      );
    },

    listForCreator(creatorId) {
      return Object.freeze(
        [...items.values()].filter((r) => r.creatorId === creatorId),
      );
    },

    all() {
      return Object.freeze([...items.values()]);
    },

    clear() {
      items.clear();
      syncRatings();
    },
  };
}
