import type { PreferencesSystem } from "../../workspace/preferences-system/preferences-system.js";

/**
 * 5. Unified Preferences — single PreferencesSystem on kernel config.
 */
export interface UnifiedPreferences {
  readonly underlying: PreferencesSystem;
  define: PreferencesSystem["define"];
  get: PreferencesSystem["get"];
  set: PreferencesSystem["set"];
  reset: PreferencesSystem["reset"];
  list: PreferencesSystem["list"];
  has: PreferencesSystem["has"];
  isCanonical(prefs: PreferencesSystem): boolean;
}

export function createUnifiedPreferences(
  preferences: PreferencesSystem,
): UnifiedPreferences {
  return {
    underlying: preferences,
    define: (def) => preferences.define(def),
    get: (key) => preferences.get(key),
    set: (key, value) => preferences.set(key, value),
    reset: (key) => preferences.reset(key),
    list: (category) => preferences.list(category),
    has: (key) => preferences.has(key),
    isCanonical: (prefs) => prefs === preferences,
  };
}
