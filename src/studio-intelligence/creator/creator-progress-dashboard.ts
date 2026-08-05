import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

export interface CreatorProgressSnapshot {
  readonly creatorId: string;
  readonly portfolioItemCount: number;
  readonly publishedListings: number;
  readonly certificationCount: number;
  readonly skillCount: number;
  readonly level?: string;
  readonly readinessScore: number;
}

/** 30. Creator Progress Dashboard — headless metrics + optional suggestion */
export function createCreatorProgressDashboard(): SilAnalyzer & {
  snapshot(context: SilAnalyzeContext): CreatorProgressSnapshot | undefined;
} {
  const moduleId = SIL_MODULE_IDS.creatorProgress;

  function snapshot(context: SilAnalyzeContext): CreatorProgressSnapshot | undefined {
    const c = context.creator;
    if (!c) return undefined;
    const score = Math.min(
      100,
      c.portfolioItemCount * 15 +
        c.publishedListings * 20 +
        c.certifications.length * 10 +
        c.skills.length * 5,
    );
    return {
      creatorId: c.creatorId,
      portfolioItemCount: c.portfolioItemCount,
      publishedListings: c.publishedListings,
      certificationCount: c.certifications.length,
      skillCount: c.skills.length,
      ...(c.level !== undefined ? { level: c.level } : {}),
      readinessScore: score,
    };
  }

  return {
    moduleId,
    snapshot,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const dash = snapshot(context);
      if (!dash) return Object.freeze([]);
      if (dash.readinessScore >= 60) return Object.freeze([]);
      return Object.freeze([
        proposeUnique(store, {
          category: "creator",
          sourceModule: moduleId,
          priority: "low",
          title: "Creator progress overview",
          message: `Progress score ${dash.readinessScore}/100 — portfolio ${dash.portfolioItemCount}, listings ${dash.publishedListings}, certs ${dash.certificationCount}.`,
          relatedEntityIds: [dash.creatorId],
          tags: ["progress", "dashboard"],
        }),
      ]);
    },
  };
}
