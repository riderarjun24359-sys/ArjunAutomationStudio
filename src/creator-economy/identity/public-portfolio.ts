import type { PublicPortfolioPage } from "../types.js";
import type { CreatorProfileService } from "./creator-profile.js";
import type { PortfolioManager } from "./portfolio-manager.js";
import type { RatingsService } from "../trust/ratings.js";

export interface PublicPortfolioService {
  render(handleOrId: string): PublicPortfolioPage;
}

export function createPublicPortfolioService(deps: {
  profiles: CreatorProfileService;
  portfolio: PortfolioManager;
  ratings: RatingsService;
  featuredCollectionIds?: (creatorId: string) => readonly string[];
}): PublicPortfolioService {
  return {
    render(handleOrId) {
      const profile =
        deps.profiles.get(handleOrId) ??
        deps.profiles.getByHandle(handleOrId);
      if (!profile) throw new Error(`Creator not found: ${handleOrId}`);
      const items = deps.portfolio.listPublished(profile.id);
      const summary = deps.ratings.summaryForCreator(profile.id);
      return {
        creatorId: profile.id,
        handle: profile.handle,
        displayName: profile.displayName,
        level: profile.level,
        verificationStatus: profile.verificationStatus,
        items,
        featuredCollectionIds: Object.freeze([
          ...(deps.featuredCollectionIds?.(profile.id) ?? []),
        ]),
        averageRating: summary.average,
        reviewCount: summary.count,
        ...(profile.bio !== undefined ? { bio: profile.bio } : {}),
      };
    },
  };
}
