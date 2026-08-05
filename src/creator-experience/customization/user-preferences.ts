import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import {
  CEX_MODULE_IDS,
  type ExperienceAction,
  type PreferenceProfile,
} from "../types.js";

export interface UserPreferencesStore {
  readonly moduleId: typeof CEX_MODULE_IDS.userPreferences;
  get<T extends string | number | boolean>(key: string, fallback: T): T;
  set(key: string, value: string | number | boolean): ExperienceAction;
  all(): Readonly<Record<string, string | number | boolean>>;
  profiles(): readonly PreferenceProfile[];
  applyProfile(profileId: string): ExperienceAction | undefined;
}

const PROFILES: readonly PreferenceProfile[] = Object.freeze([
  {
    id: "prefs-creator-default",
    name: "Creator default",
    description: "Balanced tips, recent hub on home, polite announcements.",
    values: Object.freeze({
      "cex.tips.enabled": true,
      "cex.home.showRecent": true,
      "cex.beginner.default": false,
      "cex.density": "comfortable",
    }),
  },
  {
    id: "prefs-pro-minimal",
    name: "Pro minimal",
    description: "Fewer tips, denser layout, power shortcuts.",
    values: Object.freeze({
      "cex.tips.enabled": false,
      "cex.home.showRecent": true,
      "cex.beginner.default": false,
      "cex.density": "compact",
    }),
  },
]);

export function createUserPreferences(deps: {
  events: EventBus;
}): UserPreferencesStore {
  const values: Record<string, string | number | boolean> = {
    "cex.tips.enabled": true,
    "cex.home.showRecent": true,
    "cex.beginner.default": false,
    "cex.density": "comfortable",
  };

  return {
    moduleId: CEX_MODULE_IDS.userPreferences,
    get(key, fallback) {
      const v = values[key];
      return (v === undefined ? fallback : v) as typeof fallback;
    },
    set(key, value) {
      values[key] = value;
      deps.events.publish("creator-experience.preference.changed", {
        key,
        value,
      });
      return {
        id: `pref-${key}`,
        kind: "set_preference",
        label: `Set ${key}`,
        domain: "customization",
        sourceModule: CEX_MODULE_IDS.userPreferences,
        estimatedClicksSaved: 1,
        createdAt: new Date(),
        payload: { key, value },
      };
    },
    all() {
      return Object.freeze({ ...values });
    },
    profiles() {
      return PROFILES;
    },
    applyProfile(profileId) {
      const p = PROFILES.find((x) => x.id === profileId);
      if (!p) return undefined;
      for (const [k, v] of Object.entries(p.values)) {
        values[k] = v;
      }
      deps.events.publish("creator-experience.preference.profile", {
        profileId,
      });
      return {
        id: `pref-profile-${profileId}`,
        kind: "apply_preset",
        label: `Preferences: ${p.name}`,
        domain: "customization",
        sourceModule: CEX_MODULE_IDS.userPreferences,
        estimatedClicksSaved: Object.keys(p.values).length,
        createdAt: new Date(),
        payload: { profileId },
      };
    },
  };
}
