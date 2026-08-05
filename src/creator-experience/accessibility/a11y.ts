/**
 * Headless a11y surface for Creator Experience contracts.
 * Never forces UI; provides announcement/focus metadata for consumers.
 */
export interface CreatorExperienceA11y {
  announce(message: string): void;
  lastAnnouncement(): string | undefined;
  setReducedMotion(enabled: boolean): void;
  reducedMotion(): boolean;
  focusOrder(): readonly string[];
  tipLiveRegion(): "polite";
}

export function createCreatorExperienceA11y(): CreatorExperienceA11y {
  const announcements: string[] = [];
  let reducedMotion = false;
  const order = Object.freeze([
    "cex-policy",
    "cex-onboarding",
    "cex-productivity",
    "cex-workflow",
    "cex-help",
    "cex-quality",
    "cex-customization",
    "cex-active-tips",
    "cex-dismiss",
  ]);

  return {
    announce(message) {
      announcements.push(message);
    },
    lastAnnouncement() {
      return announcements[announcements.length - 1];
    },
    setReducedMotion(enabled) {
      reducedMotion = enabled;
    },
    reducedMotion() {
      return reducedMotion;
    },
    focusOrder() {
      return order;
    },
    tipLiveRegion() {
      return "polite";
    },
  };
}
