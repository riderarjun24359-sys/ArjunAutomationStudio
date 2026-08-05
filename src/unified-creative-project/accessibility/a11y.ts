export interface UnifiedProjectA11y {
  announce(message: string): void;
  lastAnnouncement(): string | undefined;
  setHighContrast(enabled: boolean): void;
  highContrast(): boolean;
  focusOrder(): readonly string[];
}

export function createUnifiedProjectA11y(): UnifiedProjectA11y {
  const announcements: string[] = [];
  let highContrast = false;
  const order = Object.freeze([
    "dashboard",
    "global-assets",
    "task-board",
    "review-pipeline",
    "approval-center",
    "export-center",
    "video-workspace",
    "audio-workspace",
    "design-workspace",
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
