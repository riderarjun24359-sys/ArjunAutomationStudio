import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 3. Workflow Progress Intelligence */
export function createWorkflowProgressIntelligence(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.workflowProgress;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      if (!p) return Object.freeze([]);
      const total = p.tasksOpen + p.tasksCompleted;
      if (total === 0) return Object.freeze([]);
      const pct = Math.round((p.tasksCompleted / total) * 100);
      const out = [];
      if (pct === 0 && p.tasksOpen > 0) {
        out.push(
          proposeUnique(store, {
            category: "project",
            sourceModule: moduleId,
            priority: "medium",
            title: "Workflow not started",
            message: `${p.tasksOpen} task(s) are open and none are completed yet.`,
            relatedEntityIds: [p.projectId],
            tags: ["workflow", "progress"],
          }),
        );
      } else if (pct >= 40 && pct < 80 && p.milestonesCompleted < p.milestonesTotal) {
        out.push(
          proposeUnique(store, {
            category: "project",
            sourceModule: moduleId,
            priority: "low",
            title: "Update milestone progress",
            message: `Tasks are ${pct}% complete; consider advancing unfinished milestones.`,
            relatedEntityIds: [p.projectId],
            tags: ["workflow", "progress"],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
