import { describe, expect, it, vi } from "vitest";
import { createConfigurationRegistry } from "../../src/kernel/configuration-registry/configuration-registry.js";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createAccessibilityLayer } from "../../src/workspace/accessibility-layer/accessibility-layer.js";
import { createPreferencesSystem } from "../../src/workspace/preferences-system/preferences-system.js";

describe("AccessibilityLayer", () => {
  it("manages prefs, announcements, and focus order", () => {
    const events = createEventBus();
    const announced = vi.fn();
    events.subscribe("a11y.announced", announced);
    const preferences = createPreferencesSystem({
      config: createConfigurationRegistry(),
      events,
    });
    const a11y = createAccessibilityLayer({ preferences, events });

    a11y.setPreference("reduceMotion", true);
    expect(a11y.getPreferences().reduceMotion).toBe(true);

    a11y.announce("Saved", "assertive");
    expect(a11y.listAnnouncements()).toHaveLength(1);
    expect(announced).toHaveBeenCalledWith({
      message: "Saved",
      politeness: "assertive",
    });

    a11y.setFocusOrder("shell", ["nav", "main", "status"]);
    expect(a11y.nextFocus("shell", "nav")).toBe("main");
    expect(a11y.previousFocus("shell", "nav")).toBe("status");
  });
});
