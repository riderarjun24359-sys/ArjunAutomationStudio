import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { CreatorExperienceA11y } from "../accessibility/a11y.js";
import {
  CEX_MODULE_IDS,
  type AccessibilityProfile,
  type ExperienceAction,
} from "../types.js";

export interface AccessibilityProfiles {
  readonly moduleId: typeof CEX_MODULE_IDS.accessibilityProfiles;
  list(): readonly AccessibilityProfile[];
  apply(profileId: string): ExperienceAction | undefined;
  active(): AccessibilityProfile | undefined;
}

const PROFILES: readonly AccessibilityProfile[] = Object.freeze([
  {
    id: "a11y-default",
    name: "Default",
    reduceMotion: false,
    highContrast: false,
    largerTargets: false,
    screenReaderHints: true,
    keyboardOnly: false,
  },
  {
    id: "a11y-reduced-motion",
    name: "Reduced motion",
    reduceMotion: true,
    highContrast: false,
    largerTargets: false,
    screenReaderHints: true,
    keyboardOnly: false,
  },
  {
    id: "a11y-high-contrast",
    name: "High contrast",
    reduceMotion: false,
    highContrast: true,
    largerTargets: true,
    screenReaderHints: true,
    keyboardOnly: false,
  },
  {
    id: "a11y-keyboard",
    name: "Keyboard first",
    reduceMotion: true,
    highContrast: false,
    largerTargets: true,
    screenReaderHints: true,
    keyboardOnly: true,
  },
]);

export function createAccessibilityProfiles(deps: {
  events: EventBus;
  a11y: CreatorExperienceA11y;
}): AccessibilityProfiles {
  let activeId = "a11y-default";

  return {
    moduleId: CEX_MODULE_IDS.accessibilityProfiles,
    list() {
      return PROFILES;
    },
    apply(profileId) {
      const p = PROFILES.find((x) => x.id === profileId);
      if (!p) return undefined;
      activeId = profileId;
      deps.a11y.setReducedMotion(p.reduceMotion);
      deps.a11y.announce(`Accessibility profile applied: ${p.name}`);
      deps.events.publish("creator-experience.a11y.applied", { profileId });
      return {
        id: `a11y-${profileId}`,
        kind: "apply_preset",
        label: `A11y: ${p.name}`,
        domain: "customization",
        sourceModule: CEX_MODULE_IDS.accessibilityProfiles,
        estimatedClicksSaved: 5,
        createdAt: new Date(),
        payload: { profileId },
      };
    },
    active() {
      return PROFILES.find((p) => p.id === activeId);
    },
  };
}
