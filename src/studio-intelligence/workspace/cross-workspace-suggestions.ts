import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 14. Cross-workspace Suggestions */
export function createCrossWorkspaceSuggestions(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.crossWorkspace;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      if (!p) return Object.freeze([]);
      const kinds = new Set(p.workspacesActive);
      const out = [];
      if (kinds.has("video") && !kinds.has("audio")) {
        out.push(
          proposeUnique(store, {
            category: "workspace",
            sourceModule: moduleId,
            priority: "low",
            title: "Pair video with audio workspace",
            message: "Video is active; an audio workspace can help finish sound design.",
            relatedEntityIds: [p.projectId],
            tags: ["cross-workspace", "video", "audio"],
          }),
        );
      }
      if (kinds.has("design") && kinds.has("video") === false && kinds.size === 1) {
        out.push(
          proposeUnique(store, {
            category: "workspace",
            sourceModule: moduleId,
            priority: "low",
            title: "Reuse design assets in video",
            message: "Design assets can be linked into a video workspace for motion delivery.",
            relatedEntityIds: [p.projectId],
            tags: ["cross-workspace", "design", "video"],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
