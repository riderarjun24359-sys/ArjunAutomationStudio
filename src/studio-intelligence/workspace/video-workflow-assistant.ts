import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 11. Video Workflow Assistant */
export function createVideoWorkflowAssistant(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.videoWorkflow;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      const active = context.activeWorkspace ?? p?.workspacesActive[0];
      if (active !== "video" && !(p?.workspacesActive.includes("video"))) {
        return Object.freeze([]);
      }
      const videoAssets = (context.assets ?? []).filter((a) => a.kind === "video");
      const out = [];
      if (videoAssets.length === 0) {
        out.push(
          proposeUnique(store, {
            category: "workspace",
            sourceModule: moduleId,
            priority: "medium",
            title: "Import video media",
            message: "Video workspace is active but no video assets are registered.",
            tags: ["video", "workflow"],
            relatedEntityIds: p ? [p.projectId] : [],
          }),
        );
      }
      if (p && p.exportJobsCompleted === 0 && p.deliverablesReady > 0) {
        out.push(
          proposeUnique(store, {
            category: "workspace",
            sourceModule: moduleId,
            priority: "low",
            title: "Preview a video export",
            message: "Ready deliverables exist; a draft export can validate the cut.",
            tags: ["video", "export"],
            relatedEntityIds: [p.projectId],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
