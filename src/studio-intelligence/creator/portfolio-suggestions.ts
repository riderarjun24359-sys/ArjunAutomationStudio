import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 26. Portfolio Suggestions — optional Creator Economy hook */
export function createPortfolioSuggestions(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.portfolioSuggestions;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const c = context.creator;
      const p = context.project;
      if (!c) return Object.freeze([]);
      const out = [];
      if (c.portfolioItemCount === 0 && p && p.deliverablesReady > 0) {
        out.push(
          proposeUnique(store, {
            category: "creator",
            sourceModule: moduleId,
            priority: "medium",
            title: "Add finished work to portfolio",
            message: "Ready deliverables can optionally enrich your public portfolio.",
            relatedEntityIds: [c.creatorId, p.projectId],
            tags: ["portfolio", "optional"],
          }),
        );
      } else if (c.portfolioItemCount > 0 && c.portfolioItemCount < 3) {
        out.push(
          proposeUnique(store, {
            category: "creator",
            sourceModule: moduleId,
            priority: "low",
            title: "Grow your portfolio",
            message: `You have ${c.portfolioItemCount} portfolio item(s). A few more pieces can improve discovery.`,
            relatedEntityIds: [c.creatorId],
            tags: ["portfolio"],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
