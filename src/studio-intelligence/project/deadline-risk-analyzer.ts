import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 2. Deadline Risk Analyzer */
export function createDeadlineRiskAnalyzer(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.deadlineRisk;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      if (!p?.deadlineAt) return Object.freeze([]);
      const now = p.now ?? new Date();
      const msLeft = p.deadlineAt.getTime() - now.getTime();
      const daysLeft = msLeft / (1000 * 60 * 60 * 24);
      const openLoad = p.tasksOpen + (p.deliverablesTotal - p.deliverablesReady);
      const out = [];
      if (daysLeft < 0) {
        out.push(
          proposeUnique(store, {
            category: "project",
            sourceModule: moduleId,
            priority: "critical",
            title: "Deadline has passed",
            message: `Deadline for "${p.name}" is overdue with ${openLoad} open items.`,
            relatedEntityIds: [p.projectId],
            tags: ["deadline", "risk"],
          }),
        );
      } else if (daysLeft <= 3 && openLoad > 0) {
        out.push(
          proposeUnique(store, {
            category: "project",
            sourceModule: moduleId,
            priority: "high",
            title: "Deadline risk elevated",
            message: `${Math.ceil(daysLeft)} day(s) left with ${openLoad} open items.`,
            relatedEntityIds: [p.projectId],
            tags: ["deadline", "risk"],
          }),
        );
      } else if (daysLeft <= 7 && openLoad > 5) {
        out.push(
          proposeUnique(store, {
            category: "project",
            sourceModule: moduleId,
            priority: "medium",
            title: "Deadline pressure building",
            message: `About ${Math.ceil(daysLeft)} days remain and ${openLoad} items are still open.`,
            relatedEntityIds: [p.projectId],
            tags: ["deadline", "risk"],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
