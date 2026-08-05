import type { TipStore } from "../core/tip-store.js";
import { CEX_MODULE_IDS, type Tip } from "../types.js";

export interface ContextualTips {
  readonly moduleId: typeof CEX_MODULE_IDS.contextualTips;
  tipForContext(context: string): Tip;
  dismiss(tipId: string): Tip | undefined;
  active(): readonly Tip[];
}

const CONTEXT_BODIES: Readonly<Record<string, { title: string; body: string }>> =
  {
    empty_timeline: {
      title: "Empty timeline",
      body: "Drop media or open a quick-start template — one click to start editing.",
    },
    empty_bin: {
      title: "Media bin is empty",
      body: "Import files or open a sample project to explore without setup friction.",
    },
    first_export: {
      title: "Ready to export?",
      body: "Use the deliverable wizard to pick format and destination in guided steps.",
    },
    default: {
      title: "Tip",
      body: "Command search finds any action. Tips never block your work — dismiss anytime.",
    },
  };

export function createContextualTips(deps: {
  tips: TipStore;
}): ContextualTips {
  return {
    moduleId: CEX_MODULE_IDS.contextualTips,
    tipForContext(context) {
      const copy = CONTEXT_BODIES[context] ?? CONTEXT_BODIES.default!;
      return deps.tips.propose({
        domain: "help",
        sourceModule: CEX_MODULE_IDS.contextualTips,
        title: copy.title,
        body: copy.body,
        tags: ["contextual", context],
      });
    },
    dismiss(tipId) {
      return deps.tips.dismiss(tipId);
    },
    active() {
      return deps.tips.list({
        status: "active",
        sourceModule: CEX_MODULE_IDS.contextualTips,
      });
    },
  };
}
