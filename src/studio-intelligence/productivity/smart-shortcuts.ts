import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

export interface ShortcutHint {
  readonly action: string;
  readonly chord: string;
}

/** 19. Smart Shortcuts */
export function createSmartShortcuts(): SilAnalyzer & {
  hintsFor(context: SilAnalyzeContext): readonly ShortcutHint[];
} {
  const moduleId = SIL_MODULE_IDS.smartShortcuts;
  const catalog: Record<string, string> = {
    split: "Ctrl+K",
    "ripple-delete": "Shift+Delete",
    export: "Ctrl+E",
    duplicate: "Ctrl+D",
    undo: "Ctrl+Z",
  };

  return {
    moduleId,
    hintsFor(context) {
      const actions = (context.activities ?? []).map((a) => a.action);
      return Object.freeze(
        actions
          .filter((a) => catalog[a])
          .map((a) => ({ action: a, chord: catalog[a]! })),
      );
    },
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const frequent = (context.activities ?? []).filter((a) => a.count >= 3);
      const out = [];
      for (const a of frequent) {
        const chord = catalog[a.action];
        if (!chord) continue;
        out.push(
          proposeUnique(store, {
            category: "productivity",
            sourceModule: moduleId,
            priority: "low",
            title: `Shortcut for ${a.action}`,
            message: `Try ${chord} for "${a.action}" (used ${a.count} times).`,
            tags: ["shortcut", "keyboard"],
            relatedEntityIds: [],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
