import type { CreatorProfileService } from "../identity/creator-profile.js";
import type { ReputationEngine } from "../trust/reputation-engine.js";

export interface FeaturedCreator {
  readonly creatorId: string;
  readonly handle: string;
  readonly displayName: string;
  readonly score: number;
  readonly reason: string;
}

export interface FeaturedCreatorsService {
  feature(creatorId: string, reason?: string): void;
  unfeature(creatorId: string): void;
  list(limit?: number): readonly FeaturedCreator[];
  clear(): void;
}

export function createFeaturedCreatorsService(deps: {
  profiles: CreatorProfileService;
  reputation: ReputationEngine;
}): FeaturedCreatorsService {
  const manual = new Map<string, string>();

  return {
    feature(creatorId, reason = "editorial") {
      if (!deps.profiles.get(creatorId)) {
        throw new Error(`Unknown creator: ${creatorId}`);
      }
      manual.set(creatorId, reason);
    },

    unfeature(creatorId) {
      manual.delete(creatorId);
    },

    list(limit = 10) {
      const fromManual = [...manual.entries()].map(([creatorId, reason]) => {
        const p = deps.profiles.get(creatorId)!;
        const score = deps.reputation.evaluate(creatorId).score;
        return {
          creatorId,
          handle: p.handle,
          displayName: p.displayName,
          score,
          reason,
        };
      });

      const auto = deps.profiles
        .list()
        .filter((p) => !manual.has(p.id))
        .map((p) => {
          const snap = deps.reputation.evaluate(p.id);
          return {
            creatorId: p.id,
            handle: p.handle,
            displayName: p.displayName,
            score: snap.score,
            reason: "reputation",
          };
        })
        .sort((a, b) => b.score - a.score);

      return Object.freeze(
        [...fromManual, ...auto]
          .sort((a, b) => b.score - a.score)
          .slice(0, limit),
      );
    },

    clear() {
      manual.clear();
    },
  };
}
