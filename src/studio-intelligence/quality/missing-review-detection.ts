import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 22. Missing Review Detection */
export function createMissingReviewDetection(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.missingReview;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      if (!p) return Object.freeze([]);
      if (p.pendingReviews > 0) {
        return Object.freeze([
          proposeUnique(store, {
            category: "quality",
            sourceModule: moduleId,
            priority: "high",
            title: "Reviews pending",
            message: `${p.pendingReviews} review(s) await attention before delivery.`,
            relatedEntityIds: [p.projectId],
            tags: ["review", "quality"],
          }),
        ]);
      }
      if (p.deliverablesReady > 0 && p.completedReviews === 0) {
        return Object.freeze([
          proposeUnique(store, {
            category: "quality",
            sourceModule: moduleId,
            priority: "medium",
            title: "No reviews recorded",
            message: "Deliverables are ready but no review cycle is recorded yet.",
            relatedEntityIds: [p.projectId],
            tags: ["review", "quality"],
          }),
        ]);
      }
      return Object.freeze([]);
    },
  };
}
