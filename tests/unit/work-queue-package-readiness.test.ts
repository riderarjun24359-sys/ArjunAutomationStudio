import { describe, expect, it } from "vitest";
import { createCollaborationFoundation } from "../../src/collaboration/collaboration-foundation.js";
import { createDeliverablePackageStore } from "../../src/creator-e2e-workflow/deliverable-package/deliverable-package.js";
import { createReviewReadiness } from "../../src/creator-e2e-workflow/review-readiness/review-readiness.js";
import { createWorkQueue } from "../../src/creator-e2e-workflow/work-queue/work-queue.js";
import { createMediaEngine } from "../../src/media-engine/media-engine.js";
import { createProjectAssetFoundation } from "../../src/project-asset-foundation/foundation.js";

describe("Work queue, deliverable package, review readiness", () => {
  it("creates work queue items linked to tasks", () => {
    const foundation = createProjectAssetFoundation();
    foundation.boot();
    const wq = createWorkQueue({ events: foundation.kernel.events });
    const q = wq.create({ projectId: "p1", runId: "r1" });
    const item = wq.enqueue({
      queueId: q.id,
      taskId: "t1",
      title: "Prep",
      assigneeId: "alice",
    });
    expect(item.status).toBe("assigned");
    expect(wq.listItems(q.id)).toHaveLength(1);
  });

  it("gates readiness on validation and approval", () => {
    const collab = createCollaborationFoundation();
    collab.boot();
    const readiness = createReviewReadiness({ collaboration: collab });

    expect(
      readiness.check({ validationOk: false, requireApproval: false }).ready,
    ).toBe(false);

    expect(
      readiness.check({ validationOk: true, requireApproval: false }).ready,
    ).toBe(true);

    expect(
      readiness.check({
        validationOk: true,
        requireApproval: true,
        approvalId: "missing",
      }).ready,
    ).toBe(false);
  });

  it("generates a logical deliverable package manifest", () => {
    const foundation = createProjectAssetFoundation();
    foundation.boot();
    const mediaEngine = createMediaEngine({ foundation });
    mediaEngine.boot();
    const collab = createCollaborationFoundation({
      kernel: foundation.kernel,
    });
    collab.boot();

    foundation.projects.create({ id: "p1", name: "Demo" });
    foundation.assets.register({
      id: "a1",
      projectId: "p1",
      name: "Clip",
      kind: "video",
    });
    foundation.versions.record({ assetId: "a1", label: "v1" });
    mediaEngine.media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      formatId: "fmt-mp4",
      descriptor: { uri: "mem://clip.mp4", width: 1920, height: 1080 },
    });

    const store = createDeliverablePackageStore({
      events: foundation.kernel.events,
      foundation,
      mediaEngine,
      collaboration: collab,
    });

    const pkg = store.generate({
      projectId: "p1",
      runId: "r1",
      mediaIds: ["m1"],
      validationResults: { m1: { ok: true, issues: [] } },
      ready: true,
    });

    expect(pkg.assets).toHaveLength(1);
    expect(pkg.media[0]?.validationOk).toBe(true);
    expect(pkg.manifestVersion).toBe("1.0.0");
  });
});
