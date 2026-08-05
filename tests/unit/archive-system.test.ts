import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createArchiveSystem } from "../../src/project-asset-foundation/archive-system/archive-system.js";
import { createAssetRegistry } from "../../src/project-asset-foundation/asset-registry/asset-registry.js";
import { createFolderManager } from "../../src/project-asset-foundation/folder-manager/folder-manager.js";
import { createProjectRegistry } from "../../src/project-asset-foundation/project-registry/project-registry.js";

describe("ArchiveSystem", () => {
  it("archives and restores projects and assets", () => {
    const events = createEventBus();
    const projectArchived = vi.fn();
    const assetRestored = vi.fn();
    events.subscribe("project.archived", projectArchived);
    events.subscribe("asset.restored", assetRestored);

    const projects = createProjectRegistry({ events });
    projects.create({ id: "p1", name: "P" });
    const folders = createFolderManager({ projects, events });
    const assets = createAssetRegistry({ projects, folders, events });
    assets.register({ id: "a1", projectId: "p1", name: "A" });
    const archive = createArchiveSystem({ projects, assets, events });

    archive.archive({ targetKind: "project", targetId: "p1", reason: "done" });
    expect(projects.get("p1")?.status).toBe("archived");
    expect(archive.isArchived("project", "p1")).toBe(true);
    expect(projectArchived).toHaveBeenCalledWith({ projectId: "p1" });

    archive.restore("project", "p1");
    expect(projects.get("p1")?.status).toBe("active");
    expect(archive.isArchived("project", "p1")).toBe(false);

    archive.archive({ targetKind: "asset", targetId: "a1" });
    expect(assets.get("a1")?.status).toBe("archived");
    archive.restore("asset", "a1");
    expect(assets.get("a1")?.status).toBe("active");
    expect(assetRestored).toHaveBeenCalledWith({ assetId: "a1" });
  });
});
