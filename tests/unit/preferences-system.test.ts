import { describe, expect, it, vi } from "vitest";
import { createConfigurationRegistry } from "../../src/kernel/configuration-registry/configuration-registry.js";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createPreferencesSystem } from "../../src/workspace/preferences-system/preferences-system.js";

describe("PreferencesSystem", () => {
  it("defines, sets, and resets preferences on config registry", () => {
    const events = createEventBus();
    const changed = vi.fn();
    events.subscribe("preference.changed", changed);
    const prefs = createPreferencesSystem({
      config: createConfigurationRegistry(),
      events,
    });
    prefs.define({
      key: "shell.fontSize",
      description: "Shell UI font size",
      defaultValue: 14,
      category: "shell",
    });
    expect(prefs.get<number>("shell.fontSize")).toBe(14);
    prefs.set("shell.fontSize", 16);
    expect(prefs.get<number>("shell.fontSize")).toBe(16);
    prefs.reset("shell.fontSize");
    expect(prefs.get<number>("shell.fontSize")).toBe(14);
    expect(changed).toHaveBeenCalled();
    expect(prefs.list("shell")).toHaveLength(1);
  });
});
