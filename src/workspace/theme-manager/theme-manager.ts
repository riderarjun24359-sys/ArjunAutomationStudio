import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export type ThemeTokenMap = Readonly<Record<string, string>>;

export interface ThemeDefinition {
  readonly id: string;
  readonly name: string;
  readonly tokens: ThemeTokenMap;
  readonly base?: "light" | "dark" | "high-contrast";
}

export interface ThemeManager {
  register(theme: ThemeDefinition): void;
  get(id: string): ThemeDefinition | undefined;
  list(): readonly ThemeDefinition[];
  setActive(id: string): ThemeDefinition;
  getActive(): ThemeDefinition | undefined;
  getActiveId(): string | undefined;
  resolveToken(token: string): string | undefined;
}

/**
 * Theme Manager — theme registration and active token resolution (no CSS runtime).
 */
export function createThemeManager(deps: { events: EventBus }): ThemeManager {
  const { events } = deps;
  const themes = new Map<string, ThemeDefinition>();
  let activeId: string | undefined;

  return {
    register(theme) {
      if (themes.has(theme.id)) {
        throw new Error(`Theme already registered: ${theme.id}`);
      }
      themes.set(theme.id, Object.freeze({ ...theme, tokens: { ...theme.tokens } }));
      if (activeId === undefined) {
        activeId = theme.id;
        events.publish("theme.changed", { themeId: theme.id });
      }
    },

    get(id) {
      return themes.get(id);
    },

    list() {
      return Object.freeze([...themes.values()]);
    },

    setActive(id) {
      const theme = themes.get(id);
      if (!theme) {
        throw new Error(`Unknown theme: ${id}`);
      }
      activeId = id;
      events.publish("theme.changed", { themeId: id });
      return theme;
    },

    getActive() {
      return activeId ? themes.get(activeId) : undefined;
    },

    getActiveId() {
      return activeId;
    },

    resolveToken(token) {
      const active = this.getActive();
      return active?.tokens[token];
    },
  };
}
