import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createCommandPalette } from "../../src/workspace/command-palette/command-palette.js";

describe("CommandPalette", () => {
  it("filters and executes commands", async () => {
    const events = createEventBus();
    const executed = vi.fn();
    events.subscribe("command.executed", executed);
    const palette = createCommandPalette({ events });
    const handler = vi.fn();
    palette.register({
      id: "open.settings",
      title: "Open Settings",
      keywords: ["prefs", "preferences"],
      handler,
    });
    palette.register({
      id: "other",
      title: "Something Else",
      handler: vi.fn(),
    });

    const matches = palette.filter("sett");
    expect(matches[0]?.command.id).toBe("open.settings");
    await palette.execute("open.settings");
    expect(handler).toHaveBeenCalled();
    expect(executed).toHaveBeenCalledWith({ commandId: "open.settings" });
  });
});
