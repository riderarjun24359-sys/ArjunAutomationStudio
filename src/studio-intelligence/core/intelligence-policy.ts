import type { IntelligencePolicy, Suggestion } from "../types.js";

/**
 * Encodes SIL RULES: never interrupt, never replace creativity,
 * contextual only, always dismissible, no mandatory AI, human final control.
 */
export function createIntelligencePolicy(): IntelligencePolicy {
  const rules = Object.freeze([
    "Never interrupt users",
    "Never replace human creativity",
    "Only provide contextual assistance",
    "Every suggestion must be dismissible",
    "No mandatory AI",
    "Human always has final control",
  ] as const);

  return {
    neverInterruptUsers: true,
    neverReplaceHumanCreativity: true,
    contextualAssistanceOnly: true,
    everySuggestionDismissible: true,
    noMandatoryAi: true,
    humanFinalControl: true,
    allowCloudAi: false,
    allowLlmPrompts: false,
    assertSuggestion(suggestion: Suggestion) {
      if (suggestion.dismissible !== true) {
        throw new Error("SIL policy violation: suggestion must be dismissible");
      }
      if (suggestion.blocking !== false) {
        throw new Error("SIL policy violation: suggestion must be non-blocking");
      }
    },
    isAssistanceOptional(): true {
      return true;
    },
    describe() {
      return rules;
    },
  };
}
