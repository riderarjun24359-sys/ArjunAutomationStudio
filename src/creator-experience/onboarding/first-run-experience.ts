import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TipStore } from "../core/tip-store.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export interface FirstRunState {
  readonly completed: boolean;
  readonly skipped: boolean;
  readonly stepIndex: number;
  readonly steps: readonly string[];
}

export interface FirstRunExperience {
  readonly moduleId: typeof CEX_MODULE_IDS.firstRun;
  state(): FirstRunState;
  start(): ExperienceAction;
  advance(): ExperienceAction | undefined;
  skip(): ExperienceAction;
  complete(): ExperienceAction;
  isComplete(): boolean;
}

const STEPS = Object.freeze([
  "Welcome — Arjun Automation Studio is human-first and professional-first",
  "Pick a sample project or start blank in one click",
  "Optional tour — always dismissible, never interrupts work",
  "You are ready — create with confidence",
]);

export function createFirstRunExperience(deps: {
  events: EventBus;
  tips: TipStore;
}): FirstRunExperience {
  let completed = false;
  let skipped = false;
  let stepIndex = 0;

  const action = (
    kind: ExperienceAction["kind"],
    label: string,
    clicks: number,
    payload?: Record<string, unknown>,
  ): ExperienceAction => ({
    id: `fr-${kind}-${Date.now().toString(36)}`,
    kind,
    label,
    domain: "onboarding",
    sourceModule: CEX_MODULE_IDS.firstRun,
    estimatedClicksSaved: clicks,
    createdAt: new Date(),
    ...(payload ? { payload } : {}),
  });

  return {
    moduleId: CEX_MODULE_IDS.firstRun,
    state() {
      return {
        completed,
        skipped,
        stepIndex,
        steps: STEPS,
      };
    },
    start() {
      completed = false;
      skipped = false;
      stepIndex = 0;
      deps.tips.propose({
        domain: "onboarding",
        sourceModule: CEX_MODULE_IDS.firstRun,
        title: "First-run guide",
        body: "A short optional walkthrough. Dismiss anytime — your work comes first.",
        tags: ["first-run", "optional"],
      });
      const a = action("navigate", "Start first-run", 3, { step: 0 });
      deps.events.publish("creator-experience.first-run.started", {});
      return a;
    },
    advance() {
      if (completed || skipped) return undefined;
      if (stepIndex >= STEPS.length - 1) {
        return this.complete();
      }
      stepIndex += 1;
      const a = action("navigate", "Next first-run step", 1, { step: stepIndex });
      deps.events.publish("creator-experience.first-run.advanced", {
        stepIndex,
      });
      return a;
    },
    skip() {
      skipped = true;
      completed = true;
      deps.events.publish("creator-experience.first-run.skipped", {});
      return action("dismiss_tip", "Skip first-run", 4);
    },
    complete() {
      completed = true;
      stepIndex = STEPS.length - 1;
      deps.events.publish("creator-experience.first-run.completed", {});
      return action("acknowledge_success", "Complete first-run", 2);
    },
    isComplete() {
      return completed;
    },
  };
}
