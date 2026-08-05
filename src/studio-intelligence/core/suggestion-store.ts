import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  IntelligencePolicy,
  Suggestion,
  SuggestionDraft,
  SuggestionStatus,
} from "../types.js";

export interface SuggestionStore {
  propose(draft: SuggestionDraft): Suggestion;
  dismiss(suggestionId: string): Suggestion | undefined;
  get(suggestionId: string): Suggestion | undefined;
  list(filter?: {
    status?: SuggestionStatus;
    category?: Suggestion["category"];
    sourceModule?: string;
  }): readonly Suggestion[];
  clear(): void;
  activeCount(): number;
}

let seq = 0;

function nextId(): string {
  seq += 1;
  return `sil-sug-${Date.now().toString(36)}-${seq}`;
}

export function createSuggestionStore(deps: {
  events: EventBus;
  policy: IntelligencePolicy;
}): SuggestionStore {
  const byId = new Map<string, Suggestion>();

  return {
    propose(draft) {
      const title = draft.title.trim();
      const message = draft.message.trim();
      const suggestion: Suggestion = {
        id: draft.id ?? nextId(),
        category: draft.category,
        sourceModule: draft.sourceModule,
        priority: draft.priority,
        title,
        message,
        dismissible: true,
        blocking: false,
        status: "active",
        createdAt: new Date(),
        tags: Object.freeze([...(draft.tags ?? [])]),
        relatedEntityIds: Object.freeze([...(draft.relatedEntityIds ?? [])]),
        a11y: {
          ariaLabel:
            draft.a11y?.ariaLabel ??
            `Suggestion: ${title}. ${message}`,
          polite: draft.a11y?.polite ?? true,
          role: draft.a11y?.role ?? "status",
          dismissLabel: draft.a11y?.dismissLabel ?? "Dismiss suggestion",
        },
      };
      deps.policy.assertSuggestion(suggestion);
      byId.set(suggestion.id, suggestion);
      deps.events.publish("studio-intelligence.suggestion.proposed", {
        suggestionId: suggestion.id,
        category: suggestion.category,
        sourceModule: suggestion.sourceModule,
        priority: suggestion.priority,
      });
      return suggestion;
    },

    dismiss(suggestionId) {
      const current = byId.get(suggestionId);
      if (!current || current.status === "dismissed") return current;
      const dismissed: Suggestion = {
        ...current,
        status: "dismissed",
        dismissedAt: new Date(),
      };
      byId.set(suggestionId, dismissed);
      deps.events.publish("studio-intelligence.suggestion.dismissed", {
        suggestionId,
        sourceModule: dismissed.sourceModule,
      });
      return dismissed;
    },

    get(suggestionId) {
      return byId.get(suggestionId);
    },

    list(filter) {
      let items = [...byId.values()];
      if (filter?.status) {
        items = items.filter((s) => s.status === filter.status);
      }
      if (filter?.category) {
        items = items.filter((s) => s.category === filter.category);
      }
      if (filter?.sourceModule) {
        items = items.filter((s) => s.sourceModule === filter.sourceModule);
      }
      return Object.freeze(
        items.sort((a, b) => {
          const order = { critical: 0, high: 1, medium: 2, low: 3 } as const;
          return order[a.priority] - order[b.priority];
        }),
      );
    },

    clear() {
      byId.clear();
    },

    activeCount() {
      return [...byId.values()].filter((s) => s.status === "active").length;
    },
  };
}
