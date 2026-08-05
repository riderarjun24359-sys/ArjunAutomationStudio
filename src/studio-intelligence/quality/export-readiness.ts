import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 21. Export Readiness */
export function createExportReadiness(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.exportReadiness;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      if (!p) return Object.freeze([]);
      const missing = (context.assets ?? []).filter((a) => a.missing);
      const out = [];
      if (p.deliverablesReady > 0 && missing.length > 0) {
        out.push(
          proposeUnique(store, {
            category: "quality",
            sourceModule: moduleId,
            priority: "high",
            title: "Export blocked by missing assets",
            message: `${missing.length} missing asset(s) may fail an export. Resolve or unlink first.`,
            relatedEntityIds: missing.map((a) => a.id),
            tags: ["export", "readiness"],
          }),
        );
      } else if (
        p.deliverablesReady === p.deliverablesTotal &&
        p.deliverablesTotal > 0 &&
        p.exportJobsQueued === 0 &&
        p.exportJobsCompleted === 0
      ) {
        out.push(
          proposeUnique(store, {
            category: "quality",
            sourceModule: moduleId,
            priority: "medium",
            title: "Ready to export",
            message: "All deliverables are marked ready. Queue an export when you choose.",
            relatedEntityIds: [p.projectId],
            tags: ["export", "ready"],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
