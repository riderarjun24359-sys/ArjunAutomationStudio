import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createWorkspaceRegistry } from "../../src/kernel/workspace-registry/workspace-registry.js";
import { createMultiWorkspaceSupport } from "../../src/workspace/multi-workspace/multi-workspace.js";
import { createWorkspaceManager } from "../../src/workspace/workspace-manager/workspace-manager.js";

function setup() {
  const events = createEventBus();
  const workspaceManager = createWorkspaceManager({
    registry: createWorkspaceRegistry(),
    events,
  });
  workspaceManager.create({ id: "a", name: "A", kind: "project" });
  workspaceManager.create({ id: "b", name: "B", kind: "project" });
  const multi = createMultiWorkspaceSupport({ workspaceManager, events });
  return { multi, events };
}

describe("MultiWorkspaceSupport", () => {
  it("opens and switches workspaces with MRU", () => {
    const { multi, events } = setup();
    const switched = vi.fn();
    events.subscribe("workspace.switched", switched);
    multi.open("a");
    multi.open("b");
    multi.switchTo("b");
    expect(multi.getActiveId()).toBe("b");
    expect(multi.recent()).toEqual(["b", "a"]);
    expect(switched).toHaveBeenCalled();
  });

  it("closes active and falls back to MRU", () => {
    const { multi } = setup();
    multi.open("a");
    multi.open("b");
    multi.switchTo("b");
    multi.close("b");
    expect(multi.getActiveId()).toBe("a");
    expect(multi.isOpen("b")).toBe(false);
  });
});
