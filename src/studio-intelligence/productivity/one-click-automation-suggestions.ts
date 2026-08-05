import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 18. One-click Automation Suggestions — advisory only, never auto-runs */
export function createOneClickAutomationSuggestions(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.oneClickAutomation;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const activities = context.activities ?? [];
      const batchable = activities.filter((a) => a.count >= 8);
      if (batchable.length === 0) return Object.freeze([]);
      return Object.freeze(
        batchable.map((a) =>
          proposeUnique(store, {
            category: "productivity",
            sourceModule: moduleId,
            priority: "medium",
            title: "One-click automation available",
            message: `You could batch "${a.action}" (${a.count}x). SIL will not run it unless you choose to.`,
            tags: ["automation", "optional"],
            relatedEntityIds: [],
          }),
        ),
      );
    },
  };
}
