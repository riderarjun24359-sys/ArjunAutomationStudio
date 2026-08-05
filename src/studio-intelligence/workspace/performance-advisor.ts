import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 15. Performance Advisor — local heuristics only */
export function createPerformanceAdvisor(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.performanceAdvisor;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const assets = context.assets ?? [];
      const out = [];
      if (assets.length >= 500) {
        out.push(
          proposeUnique(store, {
            category: "workspace",
            sourceModule: moduleId,
            priority: "medium",
            title: "Large asset library",
            message: `${assets.length} assets loaded. Consider smart collections or proxies for smoother editing.`,
            tags: ["performance", "assets"],
            relatedEntityIds: [],
          }),
        );
      }
      const untagged = assets.filter((a) => !(a.tags && a.tags.length > 0));
      if (untagged.length >= 50) {
        out.push(
          proposeUnique(store, {
            category: "workspace",
            sourceModule: moduleId,
            priority: "low",
            title: "Tag assets for faster search",
            message: `${untagged.length} assets lack tags, which can slow discovery.`,
            tags: ["performance", "search"],
            relatedEntityIds: untagged.slice(0, 10).map((a) => a.id),
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
