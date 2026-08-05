import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 1. Project Health Engine — heuristic health score & suggestions */
export function createProjectHealthEngine(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.projectHealth;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      if (!p) return Object.freeze([]);
      const totalTasks = p.tasksOpen + p.tasksCompleted;
      const taskRatio = totalTasks === 0 ? 1 : p.tasksCompleted / totalTasks;
      const milRatio =
        p.milestonesTotal === 0
          ? 1
          : p.milestonesCompleted / p.milestonesTotal;
      const delRatio =
        p.deliverablesTotal === 0
          ? 1
          : p.deliverablesReady / p.deliverablesTotal;
      const score =
        p.healthScore ??
        Math.round((taskRatio * 0.4 + milRatio * 0.3 + delRatio * 0.3) * 100);
      const out = [];
      if (score < 50) {
        out.push(
          proposeUnique(store, {
            category: "project",
            sourceModule: moduleId,
            priority: score < 25 ? "critical" : "high",
            title: "Project health needs attention",
            message: `Health score is ${score}. Consider closing open tasks or advancing milestones.`,
            relatedEntityIds: [p.projectId],
            tags: ["health", "project"],
          }),
        );
      } else if (score < 75) {
        out.push(
          proposeUnique(store, {
            category: "project",
            sourceModule: moduleId,
            priority: "medium",
            title: "Project health is moderate",
            message: `Health score is ${score}. A short progress pass could improve readiness.`,
            relatedEntityIds: [p.projectId],
            tags: ["health", "project"],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
