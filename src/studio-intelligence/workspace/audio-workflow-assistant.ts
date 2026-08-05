import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 12. Audio Workflow Assistant */
export function createAudioWorkflowAssistant(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.audioWorkflow;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      const active = context.activeWorkspace ?? p?.workspacesActive[0];
      if (active !== "audio" && !(p?.workspacesActive.includes("audio"))) {
        return Object.freeze([]);
      }
      const audioAssets = (context.assets ?? []).filter((a) => a.kind === "audio");
      const out = [];
      if (audioAssets.length === 0) {
        out.push(
          proposeUnique(store, {
            category: "workspace",
            sourceModule: moduleId,
            priority: "medium",
            title: "Import audio media",
            message: "Audio workspace is active but no audio assets are registered.",
            tags: ["audio", "workflow"],
            relatedEntityIds: p ? [p.projectId] : [],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
