import { describe, expect, it } from "vitest";
import { createUnifiedCreativeProject } from "../../src/unified-creative-project/unified-creative-project.js";

/**
 * End-to-end Release 0.4:
 * one project → all workspaces → shared assets → workflow → export → insights
 */
describe("Unified Creative Project Release 0.4 e2e", () => {
  it("completes a cross-workspace creative project lifecycle", () => {
    const ucp = createUnifiedCreativeProject();
    ucp.boot();
    ucp.openProject({
      projectId: "e2e-uni",
      projectName: "E2E Unified",
      actorId: "creator",
      description: "Single project across video/audio/design",
    });

    ucp.attachAllWorkspaces();
    ucp.openAllWorkspaceSessions();

    // Seed assets used across workspaces
    const videoAsset = ucp.foundation.assets.register({
      id: "a-video",
      projectId: "e2e-uni",
      name: "A-Roll",
      kind: "video",
    });
    const audioAsset = ucp.foundation.assets.register({
      id: "a-audio",
      projectId: "e2e-uni",
      name: "VO Track",
      kind: "audio",
    });
    const designAsset = ucp.foundation.assets.register({
      id: "a-design",
      projectId: "e2e-uni",
      name: "Thumbnail",
      kind: "image",
    });

    ucp.foundation.tags.add(videoAsset.id, "hero");
    ucp.foundation.search.rebuild();

    const browsed = ucp.globalAssets.browse({
      projectId: "e2e-uni",
      text: "roll",
    });
    expect(browsed.some((a) => a.id === videoAsset.id)).toBe(true);

    ucp.dependencies.add({
      projectId: "e2e-uni",
      assetId: videoAsset.id,
      dependsOnAssetId: audioAsset.id,
      kind: "soft",
    });
    ucp.crossLinks.link({
      projectId: "e2e-uni",
      assetId: designAsset.id,
      fromWorkspace: "design",
      toWorkspace: "video",
      role: "thumbnail",
    });

    for (const [assetId, kind] of [
      [videoAsset.id, "video"],
      [audioAsset.id, "audio"],
      [designAsset.id, "design"],
    ] as const) {
      ucp.usageTracking.track({
        assetId,
        projectId: "e2e-uni",
        workspaceKind: kind,
        sessionId: `sess-${kind}`,
        context: "edit",
      });
    }

    // Light workspace ops prove shared project context
    expect(ucp.videoIntegration.isAttached()).toBe(true);
    expect(ucp.audioIntegration.isAttached()).toBe(true);
    expect(ucp.designIntegration.isAttached()).toBe(true);
    ucp.design.shapes.create({
      id: "thumb-rect",
      kind: "rect",
      x: 0,
      y: 0,
      width: 1920,
      height: 1080,
    });

    ucp.milestones.create({
      projectId: "e2e-uni",
      title: "Ship",
      workspaceKinds: ["video", "audio", "design"],
    });
    const del = ucp.deliverableManager.create({
      title: "Final package",
      assetIds: [videoAsset.id, audioAsset.id, designAsset.id],
    });
    ucp.deliverableManager.advance(del.id, "in_progress");
    ucp.deliverableManager.advance(del.id, "approved");

    const exported = ucp.exportCenter.buildAndExport({
      title: "Unified Delivery",
      assetIds: [videoAsset.id, audioAsset.id, designAsset.id],
      formats: ["mp4", "wav", "png"],
    });
    ucp.exportCenter.processQueue();
    expect(exported.job.formats).toHaveLength(3);

    const insights = ucp.completionAnalytics.snapshot();
    // Workspace sessions may register companion assets (e.g. version bridges)
    expect(insights.assetCount).toBeGreaterThanOrEqual(3);
    expect(ucp.resourceUsage.snapshot().usesByWorkspace.video).toBe(1);
    expect(ucp.timelineProgress.snapshot().totalDeliverables).toBe(1);

    ucp.a11y.setHighContrast(true);
    expect(ucp.a11y.highContrast()).toBe(true);
    expect(ucp.a11y.focusOrder()).toContain("dashboard");

    const verify = ucp.verify();
    expect(verify.ok).toBe(true);

    ucp.shutdown("e2e-complete");
    expect(ucp.lifecycle).toBe("shutdown");
  });
});
