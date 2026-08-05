import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createThemeManager } from "../../src/workspace/theme-manager/theme-manager.js";

describe("ThemeManager", () => {
  it("registers themes and switches active tokens", () => {
    const events = createEventBus();
    const changed = vi.fn();
    events.subscribe("theme.changed", changed);
    const themes = createThemeManager({ events });
    themes.register({
      id: "light",
      name: "Light",
      base: "light",
      tokens: { "color.bg": "#fff" },
    });
    themes.register({
      id: "dark",
      name: "Dark",
      base: "dark",
      tokens: { "color.bg": "#000" },
    });
    expect(themes.getActiveId()).toBe("light");
    themes.setActive("dark");
    expect(themes.resolveToken("color.bg")).toBe("#000");
    expect(changed).toHaveBeenCalled();
  });
});
