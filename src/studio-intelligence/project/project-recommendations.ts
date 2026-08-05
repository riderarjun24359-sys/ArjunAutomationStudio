import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 5. Project Recommendations */
export function createProjectRecommendations(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.projectRecommendations;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      if (!p) return Object.freeze([]);
      const out = [];
      if (p.workspacesActive.length === 0) {
        out.push(
          proposeUnique(store, {
            category: "project",
            sourceModule: moduleId,
            priority: "medium",
            title: "Activate a workspace",
            message: `Project "${p.name}" has no active video/audio/design workspace.`,
            relatedEntityIds: [p.projectId],
            tags: ["recommendation", "workspace"],
          }),
        );
      }
      if (p.pendingReviews === 0 && p.deliverablesReady > 0 && p.completedReviews === 0) {
        out.push(
          proposeUnique(store, {
            category: "project",
            sourceModule: moduleId,
            priority: "low",
            title: "Consider a review pass",
            message: "Ready deliverables exist without recorded reviews.",
            relatedEntityIds: [p.projectId],
            tags: ["recommendation", "review"],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
