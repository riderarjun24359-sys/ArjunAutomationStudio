import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 7. Missing Asset Detection */
export function createMissingAssetDetection(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.missingAssets;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const missing = (context.assets ?? []).filter((a) => a.missing);
      if (missing.length === 0) return Object.freeze([]);
      return Object.freeze([
        proposeUnique(store, {
          category: "asset",
          sourceModule: moduleId,
          priority: missing.length > 2 ? "high" : "medium",
          title: "Missing assets",
          message: `${missing.length} linked asset(s) appear unavailable.`,
          relatedEntityIds: missing.map((a) => a.id),
          tags: ["missing", "asset"],
        }),
      ]);
    },
  };
}
