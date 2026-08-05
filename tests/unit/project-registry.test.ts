import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createProjectRegistry } from "../../src/project-asset-foundation/project-registry/project-registry.js";

describe("ProjectRegistry", () => {
  it("creates, lists, gets, and updates projects", () => {
    const events = createEventBus();
    const created = vi.fn();
    const updated = vi.fn();
    events.subscribe("project.created", created);
    events.subscribe("project.updated", updated);
    const registry = createProjectRegistry({ events });

    const project = registry.create({
      id: "p1",
      name: "Demo",
      ownerId: "user-1",
      description: "A project",
    });
    expect(project.status).toBe("active");
    expect(registry.get("p1")?.name).toBe("Demo");
    expect(registry.list({ ownerId: "user-1" })).toHaveLength(1);
    expect(created).toHaveBeenCalledWith({ projectId: "p1" });

    const next = registry.update("p1", { name: "Demo 2" });
    expect(next.name).toBe("Demo 2");
    expect(updated).toHaveBeenCalledWith({ projectId: "p1" });
  });

  it("rejects duplicate project ids", () => {
    const registry = createProjectRegistry({ events: createEventBus() });
    registry.create({ id: "p1", name: "A" });
    expect(() => registry.create({ id: "p1", name: "B" })).toThrow(
      /already exists/,
    );
  });
});
