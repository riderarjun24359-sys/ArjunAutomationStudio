import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createFolderManager } from "../../src/project-asset-foundation/folder-manager/folder-manager.js";
import { createProjectRegistry } from "../../src/project-asset-foundation/project-registry/project-registry.js";

describe("FolderManager", () => {
  it("creates hierarchical folders within a project", () => {
    const events = createEventBus();
    const projects = createProjectRegistry({ events });
    projects.create({ id: "p1", name: "P" });
    const folders = createFolderManager({ projects, events });

    folders.create({ id: "f-root", projectId: "p1", name: "Root" });
    folders.create({
      id: "f-child",
      projectId: "p1",
      name: "Child",
      parentId: "f-root",
    });

    expect(folders.childrenOf("p1")).toHaveLength(1);
    expect(folders.childrenOf("p1", "f-root")).toHaveLength(1);
    expect(folders.rename("f-child", "Renamed").name).toBe("Renamed");
  });

  it("prevents cyclic moves", () => {
    const events = createEventBus();
    const projects = createProjectRegistry({ events });
    projects.create({ id: "p1", name: "P" });
    const folders = createFolderManager({ projects, events });
    folders.create({ id: "a", projectId: "p1", name: "A" });
    folders.create({ id: "b", projectId: "p1", name: "B", parentId: "a" });
    expect(() => folders.move("a", "b")).toThrow(/cycle/);
  });
});
