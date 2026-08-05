export interface CreatorEconomyA11y {
  announce(message: string): void;
  lastAnnouncement(): string | undefined;
  setHighContrast(enabled: boolean): void;
  highContrast(): boolean;
  focusOrder(): readonly string[];
}

export function createCreatorEconomyA11y(): CreatorEconomyA11y {
  const announcements: string[] = [];
  let highContrast = false;
  const order = Object.freeze([
    "creator-profile",
    "portfolio",
    "catalogs",
    "discovery-search",
    "revenue-dashboard",
    "moderation-queue",
    "policies",
  ]);

  return {
    announce(message) {
      announcements.push(message);
    },
    lastAnnouncement() {
      return announcements[announcements.length - 1];
    },
    setHighContrast(enabled) {
      highContrast = enabled;
    },
    highContrast() {
      return highContrast;
    },
    focusOrder() {
      return order;
    },
  };
}
