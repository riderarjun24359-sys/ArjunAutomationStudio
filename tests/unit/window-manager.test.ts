import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createWindowManager } from "../../src/workspace/window-manager/window-manager.js";

describe("WindowManager", () => {
  it("opens and focuses windows; protects main", () => {
    const events = createEventBus();
    const focused = vi.fn();
    events.subscribe("window.focused", focused);
    const windows = createWindowManager({ events });
    windows.register({ id: "main", title: "Main", kind: "main" });
    windows.register({ id: "float", title: "Float", kind: "floating" });
    windows.open("main");
    windows.focus("main");
    expect(windows.getFocused()?.id).toBe("main");
    expect(() => windows.close("main")).toThrow(/main/);
    expect(focused).toHaveBeenCalledWith({ windowId: "main" });
  });
});
