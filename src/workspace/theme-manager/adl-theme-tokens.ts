import type { ThemeDefinition, ThemeManager, ThemeTokenMap } from "./theme-manager.js";

/**
 * ADL token engine — Sprint X.1 Arjun Design Language themes expressed as
 * Theme Manager token maps, plus resolution into CSS custom property names for
 * UI shells. The Theme Manager remains the single registry; this module only
 * supplies canonical token sets and a deterministic resolver.
 */

export const ADL_THEME_IDS = {
  night: "adl.theme.forge-night",
  day: "adl.theme.forge-day",
  highContrast: "adl.theme.forge-hc",
} as const;

export type AdlThemeId = (typeof ADL_THEME_IDS)[keyof typeof ADL_THEME_IDS];

/**
 * Role tokens (ADL-02 alias layer). Every ADL theme must define all of them —
 * this is what makes themes swappable without changing interaction grammar.
 */
export const ADL_ROLE_TOKEN_KEYS = [
  "adl.role.bg.app",
  "adl.role.bg.canvas",
  "adl.role.bg.panel",
  "adl.role.bg.rail",
  "adl.role.border.subtle",
  "adl.role.border.strong",
  "adl.role.text.primary",
  "adl.role.text.secondary",
  "adl.role.text.strong",
  "adl.role.text.inverse",
  "adl.role.text.disabled",
  "adl.role.action.primary",
  "adl.role.action.primary-hover",
  "adl.role.action.primary-pressed",
  "adl.role.on-action.primary",
  "adl.role.focus",
  "adl.role.precision",
  "adl.role.success",
  "adl.role.warning",
  "adl.role.danger",
  "adl.role.info",
  "adl.role.scrim",
  "adl.role.shadow-s",
  "adl.role.shadow-m",
] as const;

export type AdlRoleTokenKey = (typeof ADL_ROLE_TOKEN_KEYS)[number];

/**
 * Baseline keys asserted by the Olympus ADL audit. Included in every ADL theme
 * so an ADL theme can be active without tripping `missingAdlTokens`.
 */
export const ADL_BASELINE_TOKEN_KEYS = [
  "adl.color.vault-1",
  "adl.color.rail-8",
  "adl.color.ember-500",
  "adl.space.2",
  "adl.elev.1",
  "adl.type.rail-sans",
] as const;

const BASELINE_TOKENS: ThemeTokenMap = Object.freeze({
  "adl.color.vault-1": "#12151A",
  "adl.color.rail-8": "#C9D1DC",
  "adl.color.ember-500": "#E86A2B",
  "adl.space.2": "8",
  "adl.elev.1": "1",
  "adl.type.rail-sans": "Arjun Rail Sans",
});

const NIGHT_ROLES: Readonly<Record<AdlRoleTokenKey, string>> = Object.freeze({
  "adl.role.bg.app": "#0B0D10",
  "adl.role.bg.canvas": "#12151A",
  "adl.role.bg.panel": "#1A1F27",
  "adl.role.bg.rail": "#242B35",
  "adl.role.border.subtle": "#323B48",
  "adl.role.border.strong": "#4A5565",
  "adl.role.text.primary": "#C9D1DC",
  "adl.role.text.secondary": "#9AA5B5",
  "adl.role.text.strong": "#E8EDF4",
  "adl.role.text.inverse": "#12151A",
  "adl.role.text.disabled": "#6B7787",
  "adl.role.action.primary": "#E86A2B",
  "adl.role.action.primary-hover": "#FF8A4C",
  "adl.role.action.primary-pressed": "#C4531C",
  "adl.role.on-action.primary": "#160B03",
  "adl.role.focus": "#3DD6E0",
  "adl.role.precision": "#3DD6E0",
  "adl.role.success": "#6BCF9A",
  "adl.role.warning": "#D4A017",
  "adl.role.danger": "#F07A78",
  "adl.role.info": "#3B7DD8",
  "adl.role.scrim": "rgba(11, 13, 16, 0.55)",
  "adl.role.shadow-s": "0 4px 12px rgba(0, 0, 0, 0.28)",
  "adl.role.shadow-m": "0 12px 32px rgba(0, 0, 0, 0.4)",
});

const DAY_ROLES: Readonly<Record<AdlRoleTokenKey, string>> = Object.freeze({
  "adl.role.bg.app": "#F3F5F8",
  "adl.role.bg.canvas": "#E6E9EF",
  "adl.role.bg.panel": "#FFFFFF",
  "adl.role.bg.rail": "#E9EEF4",
  "adl.role.border.subtle": "#D0D7E2",
  "adl.role.border.strong": "#A8B3C4",
  "adl.role.text.primary": "#1A222E",
  "adl.role.text.secondary": "#4A5565",
  "adl.role.text.strong": "#0B0D10",
  "adl.role.text.inverse": "#FFFFFF",
  "adl.role.text.disabled": "#6B7787",
  "adl.role.action.primary": "#C4531C",
  "adl.role.action.primary-hover": "#E86A2B",
  "adl.role.action.primary-pressed": "#9A3F14",
  "adl.role.on-action.primary": "#FFFFFF",
  "adl.role.focus": "#0F6F78",
  "adl.role.precision": "#0F6F78",
  "adl.role.success": "#1F7A4D",
  "adl.role.warning": "#8A6508",
  "adl.role.danger": "#B3211F",
  "adl.role.info": "#1F5BB0",
  "adl.role.scrim": "rgba(26, 34, 46, 0.35)",
  "adl.role.shadow-s": "0 4px 12px rgba(26, 34, 46, 0.12)",
  "adl.role.shadow-m": "0 12px 32px rgba(26, 34, 46, 0.16)",
});

/** ADL-09: high contrast drops shadow dependence and maximises text contrast. */
const HIGH_CONTRAST_ROLES: Readonly<Record<AdlRoleTokenKey, string>> =
  Object.freeze({
    "adl.role.bg.app": "#000000",
    "adl.role.bg.canvas": "#000000",
    "adl.role.bg.panel": "#0A0A0A",
    "adl.role.bg.rail": "#141414",
    "adl.role.border.subtle": "#FFFFFF",
    "adl.role.border.strong": "#FFFFFF",
    "adl.role.text.primary": "#FFFFFF",
    "adl.role.text.secondary": "#E6E6E6",
    "adl.role.text.strong": "#FFFFFF",
    "adl.role.text.inverse": "#000000",
    "adl.role.text.disabled": "#BFBFBF",
    "adl.role.action.primary": "#FF8A4C",
    "adl.role.action.primary-hover": "#FFA773",
    "adl.role.action.primary-pressed": "#E86A2B",
    "adl.role.on-action.primary": "#000000",
    "adl.role.focus": "#7BE9F2",
    "adl.role.precision": "#7BE9F2",
    "adl.role.success": "#7BE3AC",
    "adl.role.warning": "#FFD44D",
    "adl.role.danger": "#FF9C9A",
    "adl.role.info": "#8FBEFF",
    "adl.role.scrim": "rgba(0, 0, 0, 0.8)",
    "adl.role.shadow-s": "none",
    "adl.role.shadow-m": "none",
  });

export interface AdlThemeDefinition extends ThemeDefinition {
  readonly id: AdlThemeId;
  readonly base: NonNullable<ThemeDefinition["base"]>;
}

function toTheme(
  id: AdlThemeId,
  name: string,
  base: NonNullable<ThemeDefinition["base"]>,
  roles: Readonly<Record<AdlRoleTokenKey, string>>,
): AdlThemeDefinition {
  return Object.freeze({
    id,
    name,
    base,
    tokens: Object.freeze({ ...BASELINE_TOKENS, ...roles }),
  });
}

export const ADL_THEMES: readonly AdlThemeDefinition[] = Object.freeze([
  toTheme(ADL_THEME_IDS.night, "Forge Night", "dark", NIGHT_ROLES),
  toTheme(ADL_THEME_IDS.day, "Forge Day", "light", DAY_ROLES),
  toTheme(
    ADL_THEME_IDS.highContrast,
    "Forge High Contrast",
    "high-contrast",
    HIGH_CONTRAST_ROLES,
  ),
]);

/**
 * Registers the three ADL themes if absent and returns the ids it added.
 * Idempotent; an already-established active theme is left untouched, so
 * callers choose activation explicitly.
 */
export function registerAdlThemes(theme: ThemeManager): readonly AdlThemeId[] {
  const registered: AdlThemeId[] = [];
  for (const definition of ADL_THEMES) {
    if (!theme.get(definition.id)) {
      theme.register(definition);
      registered.push(definition.id);
    }
  }
  return Object.freeze(registered);
}

export function isAdlThemeId(id: string): id is AdlThemeId {
  return ADL_THEMES.some((theme) => theme.id === id);
}

/** Role token keys the given theme fails to define. */
export function missingAdlRoleTokens(
  theme: ThemeDefinition | undefined,
): readonly AdlRoleTokenKey[] {
  if (!theme) {
    return Object.freeze([...ADL_ROLE_TOKEN_KEYS]);
  }
  return Object.freeze(
    ADL_ROLE_TOKEN_KEYS.filter((key) => theme.tokens[key] === undefined),
  );
}

/**
 * `adl.role.bg.app` → `--adl-role-bg-app`. Deterministic and reversible enough
 * for a stylesheet contract; unknown prefixes are preserved verbatim.
 */
export function tokenToCssVariable(token: string): string {
  return `--${token.replace(/\./g, "-")}`;
}

export interface AdlTokenResolution {
  readonly themeId: string;
  readonly base: NonNullable<ThemeDefinition["base"]>;
  /** CSS custom property name → value, ready for inline style application. */
  readonly variables: Readonly<Record<string, string>>;
  readonly missingRoleTokens: readonly AdlRoleTokenKey[];
}

/**
 * Resolves the active theme into ADL CSS custom properties.
 * Missing role tokens fall back to Forge Night so the shell never renders
 * an unstyled surface, and are reported for audit.
 */
export function resolveAdlTokens(theme: ThemeManager): AdlTokenResolution {
  const active = theme.getActive();
  const missing = missingAdlRoleTokens(active);
  const variables: Record<string, string> = {};

  for (const key of ADL_ROLE_TOKEN_KEYS) {
    const value = active?.tokens[key] ?? NIGHT_ROLES[key];
    variables[tokenToCssVariable(key)] = value;
  }
  for (const key of ADL_BASELINE_TOKEN_KEYS) {
    const value = active?.tokens[key] ?? BASELINE_TOKENS[key];
    if (value !== undefined) {
      variables[tokenToCssVariable(key)] = value;
    }
  }

  return Object.freeze({
    themeId: active?.id ?? ADL_THEME_IDS.night,
    base: active?.base ?? "dark",
    variables: Object.freeze(variables),
    missingRoleTokens: missing,
  });
}
