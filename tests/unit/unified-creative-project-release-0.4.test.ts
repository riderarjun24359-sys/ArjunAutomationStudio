import { describe, expect, it } from "vitest";
import { createAssetDependencyService } from "../../src/unified-creative-project/shared-assets/asset-dependencies.js";
import { createMilestoneService } from "../../src/unified-creative-project/project-core/milestones.js";
import { createDeliverableService } from "../../src/unified-creative-project/project-core/deliverables.js";
import { createProjectHealthService } from "../../src/unified-creative-project/project-core/project-health.js";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";

describe("Unified Creative Project Release 0.4 unit", () => {
  it("manages milestones and deliverables with health scoring", () => {
    const events = createEventBus();
    const milestones = createMilestoneService({ events });
    const deliverables = createDeliverableService({ events });
    const health = createProjectHealthService({ milestones, deliverables });

    milestones.create({
      id: "m1",
      projectId: "p1",
      title: "Picture lock",
      workspaceKinds: ["video"],
    });
    milestones.updateStatus("m1", "active");
    deliverables.create({
      id: "d1",
      projectId: "p1",
      title: "Final cut",
      workspaceKind: "video",
    });
    deliverables.updateStatus("d1", "in_review");

    const snap = health.evaluate("p1");
    expect(snap.openMilestones).toBe(1);
    expect(snap.deliverablesInReview).toBe(1);
    expect(snap.score).toBeLessThan(100);
    expect(["healthy", "watch", "at_risk", "critical"]).toContain(snap.band);
  });

  it("prevents cyclic asset dependencies", () => {
    const events = createEventBus();
    const deps = createAssetDependencyService({ events });
    deps.add({
      projectId: "p1",
      assetId: "a",
      dependsOnAssetId: "b",
    });
    expect(deps.wouldCycle("p1", "b", "a")).toBe(true);
    expect(() =>
      deps.add({
        projectId: "p1",
        assetId: "b",
        dependsOnAssetId: "a",
      }),
    ).toThrow(/cycle/i);
  });
});
