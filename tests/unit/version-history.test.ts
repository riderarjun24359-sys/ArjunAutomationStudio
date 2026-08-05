import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createAssetRegistry } from "../../src/project-asset-foundation/asset-registry/asset-registry.js";
import { createFolderManager } from "../../src/project-asset-foundation/folder-manager/folder-manager.js";
import { createProjectRegistry } from "../../src/project-asset-foundation/project-registry/project-registry.js";
import { createVersionHistory } from "../../src/project-asset-foundation/version-history/version-history.js";

describe("VersionHistory", () => {
  it("records a revision chain per asset", () => {
    const events = createEventBus();
    const recorded = vi.fn();
    events.subscribe("asset.version.recorded", recorded);
    const projects = createProjectRegistry({ events });
    projects.create({ id: "p1", name: "P" });
    const folders = createFolderManager({ projects, events });
    const assets = createAssetRegistry({ projects, folders, events });
    assets.register({ id: "a1", projectId: "p1", name: "Asset" });
    const versions = createVersionHistory({ assets, events });

    const v1 = versions.record({
      assetId: "a1",
      label: "v1",
      createdBy: "actor-1",
    });
    const v2 = versions.record({ assetId: "a1", note: "tweak" });
    expect(v1.revision).toBe(1);
    expect(v2.revision).toBe(2);
    expect(versions.list("a1")).toHaveLength(2);
    expect(versions.latest("a1")?.id).toBe(v2.id);
    expect(recorded).toHaveBeenCalledTimes(2);
  });
});
