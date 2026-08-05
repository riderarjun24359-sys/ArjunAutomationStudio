import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import {
  ADL_BASELINE_TOKEN_KEYS,
  ADL_ROLE_TOKEN_KEYS,
  ADL_THEMES,
  ADL_THEME_IDS,
  isAdlThemeId,
  missingAdlRoleTokens,
  registerAdlThemes,
  resolveAdlTokens,
  tokenToCssVariable,
} from "../../src/workspace/theme-manager/adl-theme-tokens.js";
import { createThemeManager } from "../../src/workspace/theme-manager/theme-manager.js";
import { ADL_THEME_TOKEN_KEYS } from "../../src/olympus/unification/theme.js";

function manager(): ReturnType<typeof createThemeManager> {
  return createThemeManager({ events: createEventBus() });
}

describe("ADL theme tokens", () => {
  it("ships Forge Night, Day and High Contrast", () => {
    expect(ADL_THEMES.map((t) => t.id)).toEqual([
      ADL_THEME_IDS.night,
      ADL_THEME_IDS.day,
      ADL_THEME_IDS.highContrast,
    ]);
    expect(ADL_THEMES.map((t) => t.base)).toEqual([
      "dark",
      "light",
      "high-contrast",
    ]);
  });

  it("defines every role token in every theme", () => {
    for (const theme of ADL_THEMES) {
      expect(missingAdlRoleTokens(theme)).toEqual([]);
    }
    expect(missingAdlRoleTokens(undefined)).toHaveLength(
      ADL_ROLE_TOKEN_KEYS.length,
    );
  });

  it("satisfies the Olympus ADL baseline token contract", () => {
    for (const theme of ADL_THEMES) {
      for (const key of ADL_THEME_TOKEN_KEYS) {
        expect(theme.tokens[key], `${theme.id} missing ${key}`).toBeDefined();
      }
    }
    expect([...ADL_BASELINE_TOKEN_KEYS].sort()).toEqual(
      [...ADL_THEME_TOKEN_KEYS].sort(),
    );
  });

  it("drops shadow dependence in the high contrast theme", () => {
    const hc = ADL_THEMES.find((t) => t.id === ADL_THEME_IDS.highContrast);
    expect(hc?.tokens["adl.role.shadow-s"]).toBe("none");
    expect(hc?.tokens["adl.role.shadow-m"]).toBe("none");
    expect(hc?.tokens["adl.role.border.strong"]).toBe("#FFFFFF");
  });

  it("registers themes idempotently without stealing an active theme", () => {
    const theme = manager();
    theme.register({
      id: "studio-light",
      name: "Studio Light",
      base: "light",
      tokens: {},
    });
    expect(theme.getActiveId()).toBe("studio-light");

    expect(registerAdlThemes(theme)).toHaveLength(3);
    expect(registerAdlThemes(theme)).toHaveLength(0);
    expect(theme.getActiveId()).toBe("studio-light");
    expect(theme.list()).toHaveLength(4);
  });

  it("converts token names to CSS custom properties", () => {
    expect(tokenToCssVariable("adl.role.bg.app")).toBe("--adl-role-bg-app");
    expect(tokenToCssVariable("adl.color.ember-500")).toBe(
      "--adl-color-ember-500",
    );
  });

  it("resolves the active theme into CSS variables", () => {
    const theme = manager();
    registerAdlThemes(theme);
    theme.setActive(ADL_THEME_IDS.day);

    const resolved = resolveAdlTokens(theme);
    expect(resolved.themeId).toBe(ADL_THEME_IDS.day);
    expect(resolved.base).toBe("light");
    expect(resolved.missingRoleTokens).toEqual([]);
    expect(resolved.variables["--adl-role-bg-app"]).toBe("#F3F5F8");
    expect(resolved.variables["--adl-role-text-primary"]).toBe("#1A222E");
    expect(Object.keys(resolved.variables)).toHaveLength(
      ADL_ROLE_TOKEN_KEYS.length + ADL_BASELINE_TOKEN_KEYS.length,
    );
  });

  it("falls back to Forge Night values for non-ADL themes and reports gaps", () => {
    const theme = manager();
    theme.register({
      id: "studio-dark",
      name: "Studio Dark",
      base: "dark",
      tokens: { "adl.role.bg.app": "#010203" },
    });

    const resolved = resolveAdlTokens(theme);
    expect(resolved.variables["--adl-role-bg-app"]).toBe("#010203");
    expect(resolved.variables["--adl-role-text-primary"]).toBe("#C9D1DC");
    expect(resolved.missingRoleTokens.length).toBe(
      ADL_ROLE_TOKEN_KEYS.length - 1,
    );
  });

  it("identifies ADL theme ids", () => {
    expect(isAdlThemeId(ADL_THEME_IDS.night)).toBe(true);
    expect(isAdlThemeId("studio-light")).toBe(false);
  });
});
