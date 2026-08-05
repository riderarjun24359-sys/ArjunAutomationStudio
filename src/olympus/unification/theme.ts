import type { ThemeManager } from "../../workspace/theme-manager/theme-manager.js";

/** ADL theme token keys expected for premium consistency (Sprint X.1) */
export const ADL_THEME_TOKEN_KEYS = [
  "adl.color.bg",
  "adl.color.fg",
  "adl.color.accent",
  "adl.space.unit",
  "adl.elevation.surface",
  "adl.type.family",
] as const;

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
    const tokens: Record<string, string> = {};
    for (const key of ADL_THEME_TOKEN_KEYS) {
      tokens[key] =
        key === "adl.color.bg"
          ? "#0f1115"
          : key === "adl.color.fg"
            ? "#f4f4f5"
            : key === "adl.color.accent"
              ? "#3d8bfd"
              : key === "adl.space.unit"
                ? "8"
                : key === "adl.elevation.surface"
                  ? "1"
                  : "Arjun Sans";
    }
    theme.register({
      id,
      name: "Olympus ADL Baseline",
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
