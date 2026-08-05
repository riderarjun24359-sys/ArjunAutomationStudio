import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 9. Asset Organization Suggestions */
export function createAssetOrganizationSuggestions(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.assetOrganization;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const assets = context.assets ?? [];
      const unfiled = assets.filter(
        (a) => !a.folderPath || a.folderPath === "/" || a.folderPath === "",
      );
      if (unfiled.length < 3) return Object.freeze([]);
      return Object.freeze([
        proposeUnique(store, {
          category: "asset",
          sourceModule: moduleId,
          priority: "low",
          title: "Organize unfiled assets",
          message: `${unfiled.length} assets sit at the root. Grouping by kind can speed discovery.`,
          relatedEntityIds: unfiled.map((a) => a.id),
          tags: ["organization", "folders"],
        }),
      ]);
    },
  };
}
