import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { PreferencesSystem } from "../preferences-system/preferences-system.js";
import type { AnnouncementPoliteness } from "../types.js";

export interface AccessibilityPreferences {
  readonly reduceMotion: boolean;
  readonly highContrast: boolean;
  readonly screenReaderHints: boolean;
  readonly keyboardNavigation: boolean;
}

export interface Announcement {
  readonly id: string;
  readonly message: string;
  readonly politeness: AnnouncementPoliteness;
  readonly announcedAt: Date;
}

export interface AccessibilityLayer {
  getPreferences(): AccessibilityPreferences;
  setPreference<K extends keyof AccessibilityPreferences>(
    key: K,
    value: AccessibilityPreferences[K],
  ): void;
  announce(
    message: string,
    politeness?: AnnouncementPoliteness,
  ): Announcement;
  listAnnouncements(limit?: number): readonly Announcement[];
  setFocusOrder(scopeId: string, elementIds: readonly string[]): void;
  getFocusOrder(scopeId: string): readonly string[];
  nextFocus(scopeId: string, currentId: string): string | undefined;
  previousFocus(scopeId: string, currentId: string): string | undefined;
}

let announceSeq = 0;

const PREF_KEYS = {
  reduceMotion: "a11y.reduceMotion",
  highContrast: "a11y.highContrast",
  screenReaderHints: "a11y.screenReaderHints",
  keyboardNavigation: "a11y.keyboardNavigation",
} as const;

/**
 * Accessibility Layer — a11y prefs, live-region announcements, focus order helpers.
 */
export function createAccessibilityLayer(deps: {
  preferences: PreferencesSystem;
  events: EventBus;
}): AccessibilityLayer {
  const { preferences, events } = deps;
  const announcements: Announcement[] = [];
  const focusOrders = new Map<string, readonly string[]>();

  if (!preferences.has(PREF_KEYS.reduceMotion)) {
    preferences.define({
      key: PREF_KEYS.reduceMotion,
      description: "Reduce motion / animations",
      defaultValue: false,
      category: "accessibility",
    });
  }
  if (!preferences.has(PREF_KEYS.highContrast)) {
    preferences.define({
      key: PREF_KEYS.highContrast,
      description: "Prefer high-contrast presentation",
      defaultValue: false,
      category: "accessibility",
    });
  }
  if (!preferences.has(PREF_KEYS.screenReaderHints)) {
    preferences.define({
      key: PREF_KEYS.screenReaderHints,
      description: "Emit richer screen-reader hints",
      defaultValue: true,
      category: "accessibility",
    });
  }
  if (!preferences.has(PREF_KEYS.keyboardNavigation)) {
    preferences.define({
      key: PREF_KEYS.keyboardNavigation,
      description: "Enable enhanced keyboard navigation",
      defaultValue: true,
      category: "accessibility",
    });
  }

  return {
    getPreferences() {
      return {
        reduceMotion: preferences.get<boolean>(PREF_KEYS.reduceMotion),
        highContrast: preferences.get<boolean>(PREF_KEYS.highContrast),
        screenReaderHints: preferences.get<boolean>(
          PREF_KEYS.screenReaderHints,
        ),
        keyboardNavigation: preferences.get<boolean>(
          PREF_KEYS.keyboardNavigation,
        ),
      };
    },

    setPreference(key, value) {
      const prefKey = PREF_KEYS[key];
      preferences.set(prefKey, value);
    },

    announce(message, politeness = "polite") {
      announceSeq += 1;
      const announcement: Announcement = {
        id: `announce-${announceSeq}`,
        message,
        politeness,
        announcedAt: new Date(),
      };
      announcements.push(Object.freeze(announcement));
      events.publish("a11y.announced", { message, politeness });
      return announcement;
    },

    listAnnouncements(limit = 20) {
      const start = Math.max(0, announcements.length - Math.max(0, limit));
      return Object.freeze(announcements.slice(start));
    },

    setFocusOrder(scopeId, elementIds) {
      focusOrders.set(scopeId, Object.freeze([...elementIds]));
    },

    getFocusOrder(scopeId) {
      return focusOrders.get(scopeId) ?? Object.freeze([]);
    },

    nextFocus(scopeId, currentId) {
      const order = focusOrders.get(scopeId);
      if (!order || order.length === 0) {
        return undefined;
      }
      const idx = order.indexOf(currentId);
      if (idx < 0) {
        return order[0];
      }
      return order[(idx + 1) % order.length];
    },

    previousFocus(scopeId, currentId) {
      const order = focusOrders.get(scopeId);
      if (!order || order.length === 0) {
        return undefined;
      }
      const idx = order.indexOf(currentId);
      if (idx < 0) {
        return order[order.length - 1];
      }
      return order[(idx - 1 + order.length) % order.length];
    },
  };
}
