import type { ExperiencePolicy, Tip } from "../types.js";

/**
 * Encodes Sprint X.3 experience rules + SIL alignment.
 */
export function createExperiencePolicy(): ExperiencePolicy {
  return {
    everyWorkflowReducesClicks: true,
    everyScreenReducesConfusion: true,
    everyInteractionSavesTime: true,
    humanFirst: true,
    professionalFirst: true,
    neverInterruptUsers: true,
    everyTipDismissible: true,
    neverBlocking: true,
    alignWithSil: true,
    assertTip(tip: Tip) {
      if (tip.dismissible !== true) {
        throw new Error("ExperiencePolicy: tip must be dismissible");
      }
      if (tip.blocking !== false) {
        throw new Error("ExperiencePolicy: tip must never be blocking");
      }
    },
    describe() {
      return Object.freeze([
        "Every workflow must reduce clicks",
        "Every screen must reduce confusion",
        "Every interaction must save time",
        "Human-first, Professional-first",
        "Tips are dismissible and never interrupt (SIL-aligned)",
        "No mandatory assistance; creator remains in control",
      ]);
    },
  };
}
