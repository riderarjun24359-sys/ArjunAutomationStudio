import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createAssetRegistry } from "../../src/project-asset-foundation/asset-registry/asset-registry.js";
import { createFolderManager } from "../../src/project-asset-foundation/folder-manager/folder-manager.js";
import { createProjectRegistry } from "../../src/project-asset-foundation/project-registry/project-registry.js";

function setup() {
  const events = createEventBus();
  const projects = createProjectRegistry({ events });
  projects.create({ id: "p1", name: "P" });
  const folders = createFolderManager({ projects, events });
  folders.create({ id: "f1", projectId: "p1", name: "Folder" });
  const assets = createAssetRegistry({ projects, folders, events });
  return { events, projects, folders, assets };
}

describe("AssetRegistry", () => {
  it("registers assets with project/folder placement", () => {
    const { events, assets } = setup();
    const registered = vi.fn();
    events.subscribe("asset.registered", registered);

    const asset = assets.register({
      id: "a1",
      projectId: "p1",
      folderId: "f1",
      name: "Clip",
      kind: "video",
    });
    expect(asset.kind).toBe("video");
    expect(assets.list({ projectId: "p1", folderId: "f1" })).toHaveLength(1);
    expect(registered).toHaveBeenCalledWith({
      assetId: "a1",
      projectId: "p1",
    });

    assets.update("a1", { folderId: null, name: "Clip 2" });
    expect(assets.get("a1")?.folderId).toBeUndefined();
    expect(assets.get("a1")?.name).toBe("Clip 2");
  });

  it("rejects folder from another project", () => {
    const { projects, folders, assets } = setup();
    projects.create({ id: "p2", name: "P2" });
    folders.create({ id: "f2", projectId: "p2", name: "Other" });
    expect(() =>
      assets.register({
        id: "a2",
        projectId: "p1",
        folderId: "f2",
        name: "X",
      }),
    ).toThrow(/different project/);
  });
});
