import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { Suggestion } from "../../studio-intelligence/types.js";
import type { TipStore } from "../core/tip-store.js";
import { CEX_MODULE_IDS, type ExperienceAction, type Tip } from "../types.js";

/**
 * Workflow Assistant — optional SIL consumer.
 * Mirrors SIL suggestions as dismissible tips; never interrupts.
 */
export interface WorkflowAssistant {
  readonly moduleId: typeof CEX_MODULE_IDS.workflowAssistant;
  advise(context: string): Tip;
  /** Optionally consume SIL suggestions without coupling lifecycle */
  ingestSilSuggestions(suggestions: readonly Suggestion[]): readonly Tip[];
  listAdvice(): readonly Tip[];
  dismiss(tipId: string): Tip | undefined;
}

export function createWorkflowAssistant(deps: {
  events: EventBus;
  tips: TipStore;
}): WorkflowAssistant {
  return {
    moduleId: CEX_MODULE_IDS.workflowAssistant,
    advise(context) {
      const tip = deps.tips.propose({
        domain: "help",
        sourceModule: CEX_MODULE_IDS.workflowAssistant,
        title: "Workflow tip",
        body: `For "${context}", prefer one-click setup, recent work, or command search to save steps.`,
        tags: ["assistant", context],
      });
      deps.events.publish("creator-experience.assistant.advised", { context });
      return tip;
    },
    ingestSilSuggestions(suggestions) {
      const tips: Tip[] = [];
      for (const s of suggestions) {
        if (s.blocking || !s.dismissible || s.status === "dismissed") continue;
        tips.push(
          deps.tips.propose({
            domain: "help",
            sourceModule: CEX_MODULE_IDS.workflowAssistant,
            title: s.title,
            body: s.message,
            tags: ["sil-mirror", s.category, ...s.tags],
            relatedActionIds: [],
            a11y: {
              ariaLabel: s.a11y.ariaLabel,
              polite: true,
              role: "status",
              dismissLabel: s.a11y.dismissLabel,
            },
          }),
        );
      }
      deps.events.publish("creator-experience.assistant.sil-ingested", {
        count: tips.length,
      });
      return Object.freeze(tips);
    },
    listAdvice() {
      return deps.tips.list({
        status: "active",
        sourceModule: CEX_MODULE_IDS.workflowAssistant,
      });
    },
    dismiss(tipId) {
      return deps.tips.dismiss(tipId);
    },
  };
}

export function assistantAction(label: string): ExperienceAction {
  return {
    id: `wa-${Date.now().toString(36)}`,
    kind: "show_tip",
    label,
    domain: "help",
    sourceModule: CEX_MODULE_IDS.workflowAssistant,
    estimatedClicksSaved: 2,
    createdAt: new Date(),
  };
}
