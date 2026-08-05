import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TipStore } from "../core/tip-store.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export interface BeginnerMode {
  readonly moduleId: typeof CEX_MODULE_IDS.beginnerMode;
  isEnabled(): boolean;
  enable(): ExperienceAction;
  disable(): ExperienceAction;
  simplifiedActions(): readonly string[];
}

const SIMPLIFIED = Object.freeze([
  "new-from-template",
  "open-sample",
  "import-media",
  "export-deliverable",
  "ask-help",
]);

export function createBeginnerMode(deps: {
  events: EventBus;
  tips: TipStore;
}): BeginnerMode {
  let enabled = false;

  return {
    moduleId: CEX_MODULE_IDS.beginnerMode,
    isEnabled() {
      return enabled;
    },
    enable() {
      enabled = true;
      deps.tips.propose({
        domain: "onboarding",
        sourceModule: CEX_MODULE_IDS.beginnerMode,
        title: "Beginner mode on",
        body: "Advanced panels stay tucked away. Switch back anytime — professionals stay in full control.",
        tags: ["beginner", "optional"],
      });
      deps.events.publish("creator-experience.beginner.enabled", {});
      return {
        id: "beginner-on",
        kind: "set_preference",
        label: "Enable beginner mode",
        domain: "onboarding",
        sourceModule: CEX_MODULE_IDS.beginnerMode,
        estimatedClicksSaved: 5,
        createdAt: new Date(),
      };
    },
    disable() {
      enabled = false;
      deps.events.publish("creator-experience.beginner.disabled", {});
      return {
        id: "beginner-off",
        kind: "set_preference",
        label: "Disable beginner mode",
        domain: "onboarding",
        sourceModule: CEX_MODULE_IDS.beginnerMode,
        estimatedClicksSaved: 1,
        createdAt: new Date(),
      };
    },
    simplifiedActions() {
      return SIMPLIFIED;
    },
  };
}
