import { describe, expect, it } from "vitest";
import { createUnifiedCreativeProject } from "../../src/unified-creative-project/unified-creative-project.js";

describe("Unified Creative Project professional workflow", () => {
  it("runs milestones → tasks → review → approval → deliverables → export", () => {
    const ucp = createUnifiedCreativeProject();
    ucp.boot();
    ucp.openProject({
      projectId: "camp-01",
      projectName: "Campaign",
      actorId: "pm",
    });
    ucp.attachAllWorkspaces();

    const ms = ucp.milestones.create({
      projectId: "camp-01",
      title: "Creative lock",
      workspaceKinds: ["video", "design"],
    });
    ucp.milestones.updateStatus(ms.id, "active");

    ucp.sharedTimeline.add({
      projectId: "camp-01",
      title: "Lock window",
      startsAt: new Date("2026-08-01T00:00:00Z"),
      endsAt: new Date("2026-08-10T00:00:00Z"),
      milestoneId: ms.id,
    });
    ucp.sharedCalendar.add({
      projectId: "camp-01",
      title: "Client review",
      at: new Date("2026-08-08T15:00:00Z"),
      kind: "review",
      relatedId: ms.id,
    });

    const asset = ucp.foundation.assets.register({
      id: "asset-hero",
      projectId: "camp-01",
      name: "Hero Cut",
      kind: "video",
    });
    ucp.sharedRefs.publish({
      projectId: "camp-01",
      assetId: asset.id,
      alias: "hero",
      workspaceKinds: ["video", "audio"],
    });
    ucp.crossLinks.link({
      projectId: "camp-01",
      assetId: asset.id,
      fromWorkspace: "video",
      toWorkspace: "audio",
      role: "mix-source",
    });
    ucp.usageTracking.track({
      assetId: asset.id,
      projectId: "camp-01",
      workspaceKind: "video",
      sessionId: "s1",
      context: "timeline",
    });

    const task = ucp.taskBoard.create({
      title: "Polish color",
      createdBy: "pm",
      assigneeId: "colorist",
    });
    ucp.taskBoard.complete(task.id, "colorist");

    ucp.reviewPipeline.openReview({
      sessionId: "rev-1",
      createdBy: "pm",
      targetId: asset.id,
      title: "Hero review",
      workspaceKind: "video",
    });
    const approval = ucp.approvalCenter.submit({
      id: "ap-1",
      sessionId: "rev-1",
      targetId: asset.id,
      createdBy: "pm",
    });
    ucp.approvalCenter.approve(approval.id, "client", "Looks good");

    const del = ucp.deliverableManager.create({
      title: "Hero package",
      workspaceKind: "video",
      assetIds: [asset.id],
    });
    ucp.deliverableManager.advance(del.id, "approved");

    ucp.versionManager.record({
      assetId: asset.id,
      label: "v1",
      createdBy: "pm",
    });

    const { package: pkg, job } = ucp.exportCenter.buildAndExport({
      title: "Delivery",
      assetIds: [asset.id],
      formats: ["mp4", "wav"],
    });
    expect(pkg.formats).toContain("mp4");
    expect(ucp.exportCenter.processQueue()?.id).toBe(job.id);

    const dash = ucp.dashboard.render("camp-01", ["video", "audio", "design"]);
    expect(dash.overview.assetCount).toBeGreaterThanOrEqual(1);
    expect(ucp.completionAnalytics.snapshot().completionRate).toBeGreaterThan(0);
    expect(ucp.projectHealth.evaluate("camp-01").band).toBeTruthy();
  });
});
