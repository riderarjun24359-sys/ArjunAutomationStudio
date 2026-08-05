import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createLayoutEngine } from "../../src/workspace/layout-engine/layout-engine.js";

describe("LayoutEngine", () => {
  it("ensures and splits layouts", () => {
    const events = createEventBus();
    const changed = vi.fn();
    events.subscribe("layout.changed", changed);
    const layout = createLayoutEngine({ events });

    const initial = layout.ensure("ws");
    expect(initial.root.type).toBe("leaf");
    const leafId = initial.root.type === "leaf" ? initial.root.id : "";
    const split = layout.split("ws", leafId, "vertical", "aux", 0.4);
    expect(split.root.type).toBe("split");
    expect(layout.listLeaves("ws")).toHaveLength(2);
    expect(changed).toHaveBeenCalled();
  });
});
