import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 20. Time Saving Insights */
export function createTimeSavingInsights(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.timeSaving;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const activities = context.activities ?? [];
      const total = activities.reduce((n, a) => n + a.count, 0);
      if (total < 10) return Object.freeze([]);
      const top = [...activities].sort((a, b) => b.count - a.count)[0];
      if (!top) return Object.freeze([]);
      const share = Math.round((top.count / total) * 100);
      return Object.freeze([
        proposeUnique(store, {
          category: "productivity",
          sourceModule: moduleId,
          priority: "low",
          title: "Time-saving insight",
          message: `"${top.action}" is ${share}% of recent actions. Templates or shortcuts may reclaim time.`,
          tags: ["insight", "time"],
          relatedEntityIds: [],
        }),
      ]);
    },
  };
}
