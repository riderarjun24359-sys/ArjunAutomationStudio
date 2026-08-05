import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 27. Marketplace Readiness — no payments; readiness heuristics only */
export function createMarketplaceReadiness(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.marketplaceReadiness;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const c = context.creator;
      if (!c) return Object.freeze([]);
      const gaps: string[] = [];
      if (c.portfolioItemCount < 1) gaps.push("portfolio item");
      if (c.publishedListings < 1) gaps.push("published listing");
      if (!c.handle) gaps.push("creator handle");
      if (gaps.length === 0) return Object.freeze([]);
      return Object.freeze([
        proposeUnique(store, {
          category: "creator",
          sourceModule: moduleId,
          priority: "medium",
          title: "Marketplace readiness gaps",
          message: `Optional marketplace prep: missing ${gaps.join(", ")}. No payments involved.`,
          relatedEntityIds: [c.creatorId],
          tags: ["marketplace", "readiness", "optional"],
        }),
      ]);
    },
  };
}
