import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createDockingSystem } from "../../src/workspace/docking-system/docking-system.js";

describe("DockingSystem", () => {
  it("docks, moves, and undocks panels", () => {
    const docking = createDockingSystem({ events: createEventBus() });
    docking.dock("ws", "p1", "left", 0);
    expect(docking.getPlacement("ws", "p1")?.floating).toBe(false);
    docking.move("ws", "p1", "right", 1);
    expect(docking.list("ws", "right")).toHaveLength(1);
    const undocked = docking.undock("ws", "p1");
    expect(undocked.floating).toBe(true);
  });
});
