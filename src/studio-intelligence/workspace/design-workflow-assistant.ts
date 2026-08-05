import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 13. Design Workflow Assistant */
export function createDesignWorkflowAssistant(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.designWorkflow;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      const active = context.activeWorkspace ?? p?.workspacesActive[0];
      if (active !== "design" && !(p?.workspacesActive.includes("design"))) {
        return Object.freeze([]);
      }
      const designAssets = (context.assets ?? []).filter(
        (a) => a.kind === "design" || a.kind === "image",
      );
      const out = [];
      if (designAssets.length === 0) {
        out.push(
          proposeUnique(store, {
            category: "workspace",
            sourceModule: moduleId,
            priority: "medium",
            title: "Add design assets",
            message: "Design workspace is active but no design/image assets are registered.",
            tags: ["design", "workflow"],
            relatedEntityIds: p ? [p.projectId] : [],
          }),
        );
      }
      if ((context.brandTokens ?? []).length === 0) {
        out.push(
          proposeUnique(store, {
            category: "workspace",
            sourceModule: moduleId,
            priority: "low",
            title: "Define brand tokens",
            message: "Brand tokens help keep design work consistent across artboards.",
            tags: ["design", "brand"],
            relatedEntityIds: p ? [p.projectId] : [],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
