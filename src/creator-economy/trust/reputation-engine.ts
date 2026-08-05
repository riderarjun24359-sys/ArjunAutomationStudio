import type { CreatorLevel } from "../types.js";
import type { CreatorProfileService } from "../identity/creator-profile.js";
import type { RatingsService } from "./ratings.js";
import type { CertificationService } from "../identity/certifications.js";
import type { CatalogService } from "../marketplace/catalog-base.js";

export interface ReputationSnapshot {
  readonly creatorId: string;
  readonly score: number;
  readonly level: CreatorLevel;
  readonly averageRating: number;
  readonly reviewCount: number;
  readonly publishedListings: number;
  readonly certifications: number;
  readonly verified: boolean;
}

export interface ReputationEngine {
  evaluate(creatorId: string): ReputationSnapshot;
  refreshLevel(creatorId: string): ReputationSnapshot;
}

function levelFromScore(score: number): CreatorLevel {
  if (score >= 90) return "elite";
  if (score >= 75) return "pro";
  if (score >= 55) return "established";
  if (score >= 30) return "rising";
  return "newcomer";
}

export function createReputationEngine(deps: {
  profiles: CreatorProfileService;
  ratings: RatingsService;
  certifications: CertificationService;
  catalogs: readonly CatalogService[];
}): ReputationEngine {
  return {
    evaluate(creatorId) {
      const profile = deps.profiles.get(creatorId);
      if (!profile) throw new Error(`Unknown creator: ${creatorId}`);
      const rating = deps.ratings.summaryForCreator(creatorId);
      const published = deps.catalogs.reduce(
        (n, c) =>
          n + c.list({ creatorId, status: "published" }).length,
        0,
      );
      const certs = deps.certifications.list(creatorId).length;
      const verified = profile.verificationStatus === "verified";

      let score = 10;
      score += Math.min(40, rating.average * 8);
      score += Math.min(20, rating.count * 2);
      score += Math.min(20, published * 2);
      score += Math.min(10, certs * 5);
      if (verified) score += 15;
      score = Math.max(0, Math.min(100, Math.round(score)));

      return {
        creatorId,
        score,
        level: levelFromScore(score),
        averageRating: rating.average,
        reviewCount: rating.count,
        publishedListings: published,
        certifications: certs,
        verified,
      };
    },

    refreshLevel(creatorId) {
      const snap = this.evaluate(creatorId);
      deps.profiles.setLevel(creatorId, snap.level);
      return snap;
    },
  };
}
