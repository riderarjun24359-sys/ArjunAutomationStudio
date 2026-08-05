import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AchievementRecord } from "../types.js";
import type { ReputationSnapshot } from "./reputation-engine.js";

export interface AchievementSystem {
  evaluateAndAward(
    creatorId: string,
    snapshot: ReputationSnapshot,
  ): readonly AchievementRecord[];
  list(creatorId: string): readonly AchievementRecord[];
  clear(): void;
}

const RULES: readonly {
  code: string;
  title: string;
  test: (s: ReputationSnapshot) => boolean;
}[] = [
  {
    code: "first-publish",
    title: "First Publish",
    test: (s) => s.publishedListings >= 1,
  },
  {
    code: "five-star-start",
    title: "Five Reviews",
    test: (s) => s.reviewCount >= 5,
  },
  {
    code: "verified-creator",
    title: "Verified Creator",
    test: (s) => s.verified,
  },
  {
    code: "pro-tier",
    title: "Pro Tier",
    test: (s) => s.level === "pro" || s.level === "elite",
  },
];

let seq = 0;

export function createAchievementSystem(deps: {
  events: EventBus;
}): AchievementSystem {
  const earned = new Map<string, AchievementRecord[]>();

  return {
    evaluateAndAward(creatorId, snapshot) {
      const existing = earned.get(creatorId) ?? [];
      const have = new Set(existing.map((a) => a.code));
      const awarded: AchievementRecord[] = [];
      for (const rule of RULES) {
        if (have.has(rule.code)) continue;
        if (!rule.test(snapshot)) continue;
        seq += 1;
        const record: AchievementRecord = {
          id: `ach-${seq}`,
          creatorId,
          code: rule.code,
          title: rule.title,
          earnedAt: new Date(),
        };
        awarded.push(Object.freeze(record));
        deps.events.publish("creator-economy.achievement.earned", {
          creatorId,
          achievementId: record.id,
          code: record.code,
        });
      }
      if (awarded.length > 0) {
        earned.set(creatorId, [...existing, ...awarded]);
      }
      return Object.freeze(awarded);
    },

    list(creatorId) {
      return Object.freeze([...(earned.get(creatorId) ?? [])]);
    },

    clear() {
      earned.clear();
    },
  };
}
