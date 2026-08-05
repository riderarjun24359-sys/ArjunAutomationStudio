import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createWorkspaceRegistry } from "../../src/kernel/workspace-registry/workspace-registry.js";
import { createWorkspaceManager } from "../../src/workspace/workspace-manager/workspace-manager.js";

describe("WorkspaceManager", () => {
  it("creates workspaces in the kernel registry and emits events", () => {
    const registry = createWorkspaceRegistry();
    const events = createEventBus();
    const created = vi.fn();
    events.subscribe("workspace.created", created);
    const manager = createWorkspaceManager({ registry, events });

    const ws = manager.create({
      id: "org",
      name: "Org",
      kind: "organization",
    });
    expect(ws.lifecycle).toBe("active");
    expect(manager.has("org")).toBe(true);
    expect(created).toHaveBeenCalledWith({ workspaceId: "org" });
  });

  it("tracks lifecycle overrides", () => {
    const manager = createWorkspaceManager({
      registry: createWorkspaceRegistry(),
      events: createEventBus(),
    });
    manager.create({ id: "p", name: "P", kind: "project" });
    expect(manager.setLifecycle("p", "archived").lifecycle).toBe("archived");
    expect(manager.list({ lifecycle: "archived" })).toHaveLength(1);
  });
});
