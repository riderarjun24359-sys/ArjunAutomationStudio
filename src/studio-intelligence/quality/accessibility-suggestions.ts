import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 23. Accessibility Suggestions — heuristic a11y guidance for creative work */
export function createAccessibilitySuggestions(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.accessibilitySuggestions;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const assets = context.assets ?? [];
      const out = [];
      const imagesWithoutAltHint = assets.filter(
        (a) =>
          (a.kind === "image" || a.kind === "design") &&
          !(a.tags ?? []).some((t) => t.startsWith("alt:") || t === "a11y-checked"),
      );
      if (imagesWithoutAltHint.length > 0) {
        out.push(
          proposeUnique(store, {
            category: "quality",
            sourceModule: moduleId,
            priority: "medium",
            title: "Accessibility: describe visual assets",
            message: `${imagesWithoutAltHint.length} image/design asset(s) lack alt:/a11y-checked tags.`,
            relatedEntityIds: imagesWithoutAltHint.map((a) => a.id),
            tags: ["a11y", "alt-text"],
            a11y: {
              ariaLabel: "Accessibility suggestion: describe visual assets",
              polite: true,
              role: "note",
              dismissLabel: "Dismiss accessibility suggestion",
            },
          }),
        );
      }
      if (context.activeWorkspace === "video" || context.project?.workspacesActive.includes("video")) {
        out.push(
          proposeUnique(store, {
            category: "quality",
            sourceModule: moduleId,
            priority: "low",
            title: "Accessibility: consider captions",
            message: "For video delivery, captions improve access and are optional to add.",
            tags: ["a11y", "captions"],
            relatedEntityIds: context.project ? [context.project.projectId] : [],
            a11y: {
              ariaLabel: "Accessibility suggestion: consider captions",
              polite: true,
              role: "note",
              dismissLabel: "Dismiss accessibility suggestion",
            },
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
