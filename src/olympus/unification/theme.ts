import type { ThemeManager } from "../../workspace/theme-manager/theme-manager.js";

/**
 * ADL theme token keys aligned to Sprint X.1 vocabulary (headless baseline).
 * Full visual ADL compliance requires a UI surface; this is contractual mapping.
 */
export const ADL_THEME_TOKEN_KEYS = [
  "adl.color.vault-1",
  "adl.color.rail-8",
  "adl.color.ember-500",
  "adl.space.2",
  "adl.elev.1",
  "adl.type.rail-sans",
] as const;

/** Maps legacy Olympus placeholder keys → Sprint X.1 tokens (readiness docs). */
export const ADL_TOKEN_LEGACY_MAP = Object.freeze({
  "adl.color.bg": "adl.color.vault-1",
  "adl.color.fg": "adl.color.rail-8",
  "adl.color.accent": "adl.color.ember-500",
  "adl.space.unit": "adl.space.2",
  "adl.elevation.surface": "adl.elev.1",
  "adl.type.family": "adl.type.rail-sans",
} as const);

/**
 * 6. Unified Theme Experience — ThemeManager + ADL token checklist.
 */
export interface UnifiedTheme {
  readonly underlying: ThemeManager;
  register: ThemeManager["register"];
  setActive: ThemeManager["setActive"];
  getActive: ThemeManager["getActive"];
  resolveToken: ThemeManager["resolveToken"];
  list: ThemeManager["list"];
  isCanonical(theme: ThemeManager): boolean;
  /** Missing ADL token keys on active theme */
  missingAdlTokens(): readonly string[];
  ensureAdlBaseline(themeId?: string): void;
}

export function createUnifiedTheme(theme: ThemeManager): UnifiedTheme {
  function ensureAdlBaseline(themeId?: string): void {
    const id = themeId ?? "olympus-adl-baseline";
    if (theme.get(id)) {
      theme.setActive(id);
      return;
    }
    const tokens: Record<string, string> = {
      "adl.color.vault-1": "#12151A",
      "adl.color.rail-8": "#C9D1DC",
      "adl.color.ember-500": "#E86A2B",
      "adl.space.2": "8",
      "adl.elev.1": "1",
      "adl.type.rail-sans": "Arjun Rail Sans",
    };
    theme.register({
      id,
      name: "Olympus ADL Baseline (X.1)",
      base: "dark",
      tokens,
    });
    theme.setActive(id);
  }

  return {
    underlying: theme,
    register: (t) => theme.register(t),
    setActive: (id) => theme.setActive(id),
    getActive: () => theme.getActive(),
    resolveToken: (token) => theme.resolveToken(token),
    list: () => theme.list(),
    isCanonical: (t) => t === theme,
    missingAdlTokens() {
      const active = theme.getActive();
      if (!active) return Object.freeze([...ADL_THEME_TOKEN_KEYS]);
      return Object.freeze(
        ADL_THEME_TOKEN_KEYS.filter((k) => active.tokens[k] === undefined),
      );
    },
    ensureAdlBaseline,
  };
}
