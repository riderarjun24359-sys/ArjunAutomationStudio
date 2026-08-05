/**
 * Olympus accessibility surface — polite announcements for unification events.
 */
export interface OlympusA11y {
  announceUnification(message: string): { readonly message: string; readonly polite: true };
  liveRegion(): "polite";
}

export function createOlympusA11y(): OlympusA11y {
  return {
    announceUnification(message) {
      return { message, polite: true };
    },
    liveRegion() {
      return "polite";
    },
  };
}
