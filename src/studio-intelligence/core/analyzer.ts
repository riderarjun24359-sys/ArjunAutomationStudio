import type { SilAnalyzeContext, Suggestion } from "../types.js";
import type { SuggestionStore } from "./suggestion-store.js";

export interface SilAnalyzer {
  readonly moduleId: string;
  analyze(context: SilAnalyzeContext, store: SuggestionStore): readonly Suggestion[];
}

export function proposeUnique(
  store: SuggestionStore,
  draft: Parameters<SuggestionStore["propose"]>[0],
): Suggestion {
  const existing = store
    .list({ status: "active", sourceModule: draft.sourceModule })
    .find(
      (s) =>
        s.title === draft.title &&
        s.message === draft.message &&
        JSON.stringify(s.relatedEntityIds) ===
          JSON.stringify(draft.relatedEntityIds ?? []),
    );
  if (existing) return existing;
  return store.propose(draft);
}
