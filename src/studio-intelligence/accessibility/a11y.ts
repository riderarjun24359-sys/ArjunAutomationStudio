/**
 * Headless a11y surface for SIL suggestion contracts.
 * Never forces UI; provides announcement/focus metadata for consumers.
 */
export interface StudioIntelligenceA11y {
  announce(message: string): void;
  lastAnnouncement(): string | undefined;
  setReducedMotion(enabled: boolean): void;
  reducedMotion(): boolean;
  focusOrder(): readonly string[];
  suggestionLiveRegion(): "polite";
}

export function createStudioIntelligenceA11y(): StudioIntelligenceA11y {
  const announcements: string[] = [];
  let reducedMotion = false;
  const order = Object.freeze([
    "sil-policy",
    "sil-active-suggestions",
    "sil-project",
    "sil-asset",
    "sil-workspace",
    "sil-productivity",
    "sil-quality",
    "sil-creator",
    "sil-dismiss",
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
    suggestionLiveRegion() {
      return "polite";
    },
  };
}
