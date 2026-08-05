import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 8. Brand Consistency Engine */
export function createBrandConsistencyEngine(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.brandConsistency;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const tokens = new Set(context.brandTokens ?? []);
      if (tokens.size === 0) return Object.freeze([]);
      const offenders = (context.assets ?? []).filter((a) => {
        const refs = a.brandTokenRefs ?? [];
        if (refs.length === 0) return false;
        return refs.some((r) => !tokens.has(r));
      });
      if (offenders.length === 0) return Object.freeze([]);
      return Object.freeze([
        proposeUnique(store, {
          category: "asset",
          sourceModule: moduleId,
          priority: "medium",
          title: "Brand consistency gaps",
          message: `${offenders.length} asset(s) reference tokens outside the project brand set.`,
          relatedEntityIds: offenders.map((a) => a.id),
          tags: ["brand", "consistency"],
        }),
      ]);
    },
  };
}
