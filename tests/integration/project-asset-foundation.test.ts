import { describe, expect, it, vi } from "vitest";
import { createProjectAssetFoundation } from "../../src/project-asset-foundation/foundation.js";
import { createStudioShell } from "../../src/workspace/studio-shell.js";

describe("Project & Asset Foundation integration", () => {
  it("boots with kernel services and health probes", async () => {
    const foundation = createProjectAssetFoundation();
    const onBoot = vi.fn();
    foundation.kernel.events.subscribe("foundation.booted", onBoot);

    foundation.boot();

    expect(foundation.lifecycle).toBe("booted");
    expect(foundation.kernel.lifecycle).toBe("booted");
    expect(onBoot).toHaveBeenCalledWith({ version: foundation.version });
    expect(foundation.kernel.services.has("project-asset.foundation")).toBe(
      true,
    );
    expect(
      foundation.kernel.featureFlags.isEnabled("project-asset.foundation"),
    ).toBe(true);
    expect(
      foundation.kernel.modules
        .get("M0")
        ?.capabilities.some((c) => c.id === "project-asset-foundation"),
    ).toBe(true);
    expect(foundation.kernel.modules.get("M5")?.status).toBe("kernel");

    const health = await foundation.kernel.checkHealth();
    expect(health.status).toBe("healthy");
    expect(
      health.components.some(
        (c) => c.componentId === "project-asset-foundation",
      ),
    ).toBe(true);
  });

  it("runs end-to-end project → asset → search → archive flow with workspace", () => {
    const shell = createStudioShell();
    const foundation = createProjectAssetFoundation({ shell });
    foundation.boot();

    shell.workspaces.create({
      id: "ws-1",
      name: "Client WS",
      kind: "project",
    });

    const project = foundation.projects.create({
      id: "proj-1",
      name: "Campaign",
      ownerId: "owner-1",
    });
    foundation.workspaceProjects.link("ws-1", project.id);

    foundation.folders.create({
      id: "folder-1",
      projectId: project.id,
      name: "Footage",
    });
    const asset = foundation.assets.register({
      id: "asset-1",
      projectId: project.id,
      folderId: "folder-1",
      name: "Opening Shot",
      kind: "video",
    });

    foundation.tags.add(asset.id, "hero");
    foundation.metadata.set(asset.id, "channel", "youtube");
    foundation.versions.record({
      assetId: asset.id,
      label: "cut-1",
      createdBy: "editor-1",
    });

    const importJob = foundation.importQueue.enqueue({
      projectId: project.id,
      sourceRef: "stub://in",
    });
    foundation.importQueue.complete(importJob.id);

    const exportJob = foundation.exportQueue.enqueue({
      assetId: asset.id,
      targetRef: "stub://out",
    });
    foundation.exportQueue.start(exportJob.id);
    foundation.exportQueue.complete(exportJob.id);

    foundation.recentFiles.touch("actor-1", asset.id);
    foundation.favorites.add("actor-1", asset.id);
    const collection = foundation.collections.create({
      id: "col-1",
      name: "Selects",
      scopeId: "ws-1",
    });
    foundation.collections.addAsset(collection.id, asset.id);

    const hits = foundation.search.search({
      text: "opening",
      tags: ["hero"],
      metadata: { channel: "youtube" },
    });
    expect(hits.some((h) => h.assetId === asset.id)).toBe(true);

    foundation.archive.archive({
      targetKind: "asset",
      targetId: asset.id,
      archivedBy: "actor-1",
    });
    expect(foundation.assets.get(asset.id)?.status).toBe("archived");
    foundation.archive.restore("asset", asset.id);
    expect(foundation.assets.get(asset.id)?.status).toBe("active");

    expect(foundation.workspaceProjects.isLinked("ws-1", project.id)).toBe(true);
    expect(foundation.favorites.has("actor-1", asset.id)).toBe(true);
    expect(foundation.recentFiles.list("actor-1")[0]?.assetId).toBe(asset.id);
    expect(foundation.versions.latest(asset.id)?.label).toBe("cut-1");
    expect(foundation.importQueue.get(importJob.id)?.status).toBe("completed");
    expect(foundation.exportQueue.get(exportJob.id)?.status).toBe("completed");
  });

  it("shuts down cleanly", () => {
    const foundation = createProjectAssetFoundation();
    foundation.boot();
    const onShutdown = vi.fn();
    foundation.kernel.events.subscribe("foundation.shutdown", onShutdown);
    foundation.shutdown("done");
    expect(onShutdown).toHaveBeenCalledWith({ reason: "done" });
    expect(foundation.lifecycle).toBe("shutdown");
    expect(foundation.kernel.lifecycle).toBe("shutdown");
  });
});
