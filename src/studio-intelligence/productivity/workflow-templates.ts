import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

export interface WorkflowTemplate {
  readonly id: string;
  readonly name: string;
  readonly steps: readonly string[];
  readonly workspaceKind: "video" | "audio" | "design" | "multi";
}

const DEFAULT_TEMPLATES: readonly WorkflowTemplate[] = Object.freeze([
  {
    id: "tpl-video-short",
    name: "Short-form video",
    steps: ["import", "rough-cut", "audio-pass", "export-draft"],
    workspaceKind: "video",
  },
  {
    id: "tpl-podcast",
    name: "Podcast episode",
    steps: ["import", "noise-pass", "markers", "export"],
    workspaceKind: "audio",
  },
  {
    id: "tpl-brand-kit",
    name: "Brand kit refresh",
    steps: ["tokens", "components", "export-svg"],
    workspaceKind: "design",
  },
]);

/** 17. Workflow Templates */
export function createWorkflowTemplates(): SilAnalyzer & {
  listTemplates(): readonly WorkflowTemplate[];
} {
  const moduleId = SIL_MODULE_IDS.workflowTemplates;
  return {
    moduleId,
    listTemplates() {
      return DEFAULT_TEMPLATES;
    },
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const p = context.project;
      if (!p || p.tasksCompleted > 0) return Object.freeze([]);
      const kind = context.activeWorkspace ?? p.workspacesActive[0] ?? "video";
      const match = DEFAULT_TEMPLATES.find(
        (t) => t.workspaceKind === kind || t.workspaceKind === "multi",
      );
      if (!match) return Object.freeze([]);
      return Object.freeze([
        proposeUnique(store, {
          category: "productivity",
          sourceModule: moduleId,
          priority: "low",
          title: `Try template: ${match.name}`,
          message: `Optional starter steps: ${match.steps.join(" → ")}.`,
          tags: ["template", kind],
          relatedEntityIds: [p.projectId],
        }),
      ]);
    },
  };
}
