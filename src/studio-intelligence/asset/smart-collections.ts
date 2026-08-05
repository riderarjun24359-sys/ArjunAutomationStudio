import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

export interface SmartCollectionProposal {
  readonly name: string;
  readonly assetIds: readonly string[];
  readonly rule: string;
}

/** 10. Smart Collections — heuristic collection proposals */
export function createSmartCollections(): SilAnalyzer & {
  proposeCollections(context: SilAnalyzeContext): readonly SmartCollectionProposal[];
} {
  const moduleId = SIL_MODULE_IDS.smartCollections;

  function proposeCollections(
    context: SilAnalyzeContext,
  ): readonly SmartCollectionProposal[] {
    const assets = context.assets ?? [];
    const byKind = new Map<string, string[]>();
    for (const a of assets) {
      const list = byKind.get(a.kind) ?? [];
      list.push(a.id);
      byKind.set(a.kind, list);
    }
    const proposals: SmartCollectionProposal[] = [];
    for (const [kind, ids] of byKind) {
      if (ids.length < 2) continue;
      proposals.push({
        name: `Smart: ${kind}`,
        assetIds: Object.freeze(ids),
        rule: `kind === "${kind}"`,
      });
    }
    return Object.freeze(proposals);
  }

  return {
    moduleId,
    proposeCollections,
    analyze(context, store: SuggestionStore) {
      const proposals = proposeCollections(context);
      if (proposals.length === 0) return Object.freeze([]);
      return Object.freeze([
        proposeUnique(store, {
          category: "asset",
          sourceModule: moduleId,
          priority: "low",
          title: "Smart collections available",
          message: `${proposals.length} rule-based collection(s) could group related assets.`,
          tags: ["collections", "smart"],
          relatedEntityIds: proposals.flatMap((p) => [...p.assetIds]).slice(0, 20),
        }),
      ]);
    },
  };
}
