import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createProjectRegistry } from "../../src/project-asset-foundation/project-registry/project-registry.js";
import { createWorkspaceProjects } from "../../src/project-asset-foundation/workspace-projects/workspace-projects.js";

describe("WorkspaceProjects", () => {
  it("links projects to workspace ids", () => {
    const events = createEventBus();
    const linked = vi.fn();
    events.subscribe("workspace-project.linked", linked);
    const projects = createProjectRegistry({ events });
    projects.create({ id: "p1", name: "P" });
    const wp = createWorkspaceProjects({
      projects,
      events,
      workspaceExists: (id) => id === "ws-1",
    });

    const link = wp.link("ws-1", "p1");
    expect(link.workspaceId).toBe("ws-1");
    expect(wp.isLinked("ws-1", "p1")).toBe(true);
    expect(wp.listByWorkspace("ws-1")).toHaveLength(1);
    expect(linked).toHaveBeenCalledWith({ workspaceId: "ws-1", projectId: "p1" });

    expect(wp.unlink("ws-1", "p1")).toBe(true);
    expect(wp.isLinked("ws-1", "p1")).toBe(false);
  });

  it("validates workspace existence when provided", () => {
    const events = createEventBus();
    const projects = createProjectRegistry({ events });
    projects.create({ id: "p1", name: "P" });
    const wp = createWorkspaceProjects({
      projects,
      events,
      workspaceExists: () => false,
    });
    expect(() => wp.link("missing", "p1")).toThrow(/Workspace not found/);
  });
});
