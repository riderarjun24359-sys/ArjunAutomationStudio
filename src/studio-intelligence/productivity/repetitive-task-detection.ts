import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 16. Repetitive Task Detection */
export function createRepetitiveTaskDetection(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.repetitiveTasks;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const activities = context.activities ?? [];
      const out = [];
      for (const a of activities) {
        if (a.count < 5) continue;
        out.push(
          proposeUnique(store, {
            category: "productivity",
            sourceModule: moduleId,
            priority: "medium",
            title: "Repetitive action detected",
            message: `Action "${a.action}" occurred ${a.count} times. A template or shortcut may help.`,
            tags: ["repetitive", "automation"],
            relatedEntityIds: [],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
