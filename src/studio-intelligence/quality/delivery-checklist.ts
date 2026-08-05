import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

export interface ChecklistItem {
  readonly id: string;
  readonly label: string;
  readonly done: boolean;
}

/** 25. Delivery Checklist */
export function createDeliveryChecklist(): SilAnalyzer & {
  buildChecklist(context: SilAnalyzeContext): readonly ChecklistItem[];
} {
  const moduleId = SIL_MODULE_IDS.deliveryChecklist;

  function buildChecklist(context: SilAnalyzeContext): readonly ChecklistItem[] {
    const p = context.project;
    const missing = (context.assets ?? []).filter((a) => a.missing).length;
    return Object.freeze([
      {
        id: "deliverables",
        label: "All deliverables ready",
        done: !!p && p.deliverablesTotal > 0 && p.deliverablesReady === p.deliverablesTotal,
      },
      {
        id: "reviews",
        label: "Reviews completed",
        done: !!p && p.pendingReviews === 0 && p.completedReviews > 0,
      },
      {
        id: "assets",
        label: "No missing assets",
        done: missing === 0,
      },
      {
        id: "export",
        label: "Export completed or queued",
        done: !!p && (p.exportJobsCompleted > 0 || p.exportJobsQueued > 0),
      },
    ]);
  }

  return {
    moduleId,
    buildChecklist,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const items = buildChecklist(context);
      const open = items.filter((i) => !i.done);
      if (open.length === 0) return Object.freeze([]);
      return Object.freeze([
        proposeUnique(store, {
          category: "quality",
          sourceModule: moduleId,
          priority: open.length >= 3 ? "high" : "medium",
          title: "Delivery checklist incomplete",
          message: `${open.length} checklist item(s) remain: ${open.map((i) => i.label).join("; ")}.`,
          tags: ["delivery", "checklist"],
          relatedEntityIds: context.project ? [context.project.projectId] : [],
        }),
      ]);
    },
  };
}
