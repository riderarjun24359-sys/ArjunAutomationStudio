import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 6. Duplicate Asset Detection */
export function createDuplicateAssetDetection(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.duplicateAssets;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const assets = context.assets ?? [];
      const byHash = new Map<string, string[]>();
      const byName = new Map<string, string[]>();
      for (const a of assets) {
        if (a.contentHash) {
          const list = byHash.get(a.contentHash) ?? [];
          list.push(a.id);
          byHash.set(a.contentHash, list);
        }
        const key = a.name.trim().toLowerCase();
        const names = byName.get(key) ?? [];
        names.push(a.id);
        byName.set(key, names);
      }
      const out = [];
      for (const [, ids] of byHash) {
        if (ids.length < 2) continue;
        out.push(
          proposeUnique(store, {
            category: "asset",
            sourceModule: moduleId,
            priority: "medium",
            title: "Duplicate assets detected",
            message: `${ids.length} assets share the same content hash.`,
            relatedEntityIds: ids,
            tags: ["duplicate", "asset"],
          }),
        );
      }
      for (const [name, ids] of byName) {
        if (ids.length < 2) continue;
        const already = out.some((s) =>
          ids.every((id) => s.relatedEntityIds.includes(id)),
        );
        if (already) continue;
        out.push(
          proposeUnique(store, {
            category: "asset",
            sourceModule: moduleId,
            priority: "low",
            title: "Similar asset names",
            message: `Multiple assets named "${name}" may be duplicates.`,
            relatedEntityIds: ids,
            tags: ["duplicate", "naming"],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
