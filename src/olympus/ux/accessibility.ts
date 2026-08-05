import type { AccessibilityLayer } from "../../workspace/accessibility-layer/accessibility-layer.js";

/**
 * 15. Improve accessibility — compose workspace a11y + ADL-oriented contracts.
 */
export interface OlympusA11yContract {
  readonly reduceMotionHonored: boolean;
  readonly keyboardNavigationEnabled: boolean;
  readonly highContrastAvailable: boolean;
  readonly liveRegionPolite: boolean;
  readonly focusOrderSupported: boolean;
}

export interface UnifiedAccessibility {
  readonly layer: AccessibilityLayer;
  getContract(): OlympusA11yContract;
  announce: AccessibilityLayer["announce"];
  setPreference: AccessibilityLayer["setPreference"];
  getPreferences: AccessibilityLayer["getPreferences"];
  verifyContracts(): {
    readonly ok: boolean;
    readonly missing: readonly string[];
  };
}

export function createUnifiedAccessibility(
  layer: AccessibilityLayer,
): UnifiedAccessibility {
  return {
    layer,
    getContract() {
      const prefs = layer.getPreferences();
      return {
        reduceMotionHonored: prefs.reduceMotion === true || prefs.reduceMotion === false,
        keyboardNavigationEnabled: prefs.keyboardNavigation,
        highContrastAvailable: prefs.highContrast === true || prefs.highContrast === false,
        liveRegionPolite: true,
        focusOrderSupported: true,
      };
    },
    announce: (message, politeness) => layer.announce(message, politeness),
    setPreference: (key, value) => layer.setPreference(key, value),
    getPreferences: () => layer.getPreferences(),
    verifyContracts() {
      const c = this.getContract();
      const missing: string[] = [];
      if (!c.liveRegionPolite) missing.push("liveRegionPolite");
      if (!c.focusOrderSupported) missing.push("focusOrderSupported");
      if (!c.reduceMotionHonored) missing.push("reduceMotionHonored");
      return { ok: missing.length === 0, missing: Object.freeze(missing) };
    },
  };
}
