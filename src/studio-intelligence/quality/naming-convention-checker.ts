import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

const DEFAULT_PATTERN = /^[a-z0-9]+([_-][a-z0-9]+)*(\.[a-z0-9]+)?$/i;

/** 24. Naming Convention Checker */
export function createNamingConventionChecker(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.namingConvention;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const pattern = context.namingPattern ?? DEFAULT_PATTERN;
      const offenders = (context.assets ?? []).filter(
        (a) => !pattern.test(a.name.trim()),
      );
      if (offenders.length === 0) return Object.freeze([]);
      return Object.freeze([
        proposeUnique(store, {
          category: "quality",
          sourceModule: moduleId,
          priority: "low",
          title: "Naming convention drift",
          message: `${offenders.length} asset name(s) do not match the project naming pattern.`,
          relatedEntityIds: offenders.map((a) => a.id),
          tags: ["naming", "convention"],
        }),
      ]);
    },
  };
}
