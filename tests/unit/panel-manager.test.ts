import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createPanelManager } from "../../src/workspace/panel-manager/panel-manager.js";

describe("PanelManager", () => {
  it("registers, opens, and focuses panels", () => {
    const events = createEventBus();
    const opened = vi.fn();
    events.subscribe("panel.opened", opened);
    const panels = createPanelManager({ events });
    panels.register({ id: "a", title: "A", workspaceId: "ws" });
    panels.open("ws", "a");
    panels.focus("ws", "a");
    expect(panels.getFocused("ws")?.id).toBe("a");
    expect(opened).toHaveBeenCalledWith({ panelId: "a", workspaceId: "ws" });
  });
});
