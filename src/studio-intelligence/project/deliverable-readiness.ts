import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 4. Deliverable Readiness */
export function createDeliverableReadiness(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.deliverableReadiness;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      if (!p || p.deliverablesTotal === 0) return Object.freeze([]);
      const pending = p.deliverablesTotal - p.deliverablesReady;
      const out = [];
      if (pending > 0) {
        out.push(
          proposeUnique(store, {
            category: "project",
            sourceModule: moduleId,
            priority: pending > 3 ? "high" : "medium",
            title: "Deliverables not ready",
            message: `${pending} of ${p.deliverablesTotal} deliverable(s) still need readiness checks.`,
            relatedEntityIds: [p.projectId],
            tags: ["deliverable", "readiness"],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
