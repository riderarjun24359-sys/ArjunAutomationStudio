import { describe, expect, it, vi } from "vitest";
import { createCreatorE2EWorkflow } from "../../src/creator-e2e-workflow/creator-e2e-workflow.js";
import { CREATOR_WORKFLOW_STEP_IDS } from "../../src/creator-workflow/types.js";
import type { WorkflowStartInput } from "../../src/creator-e2e-workflow/types.js";

function happyPathInput(
  overrides: Partial<WorkflowStartInput> = {},
): WorkflowStartInput {
  return {
    projectId: "proj-e2e-1",
    projectName: "E2E Delivery",
    ownerId: "owner-1",
    workspaceId: "ws-e2e-1",
    media: [
      {
        assetId: "asset-1",
        mediaId: "media-1",
        name: "Hero Clip",
        kind: "video",
        formatId: "fmt-mp4",
        uri: "mem://hero.mp4",
        width: 1920,
        height: 1080,
        sourceRef: "upload://hero.mp4",
      },
    ],
    tags: ["delivery", "client"],
    tasks: [
      {
        title: "QC package",
        assigneeId: "alice",
        createdBy: "carol",
      },
    ],
    review: {
      openedBy: "alice",
      reviewerId: "bob",
      autoApprove: true,
    },
    archiveBy: "owner-1",
    ...overrides,
  };
}

describe("End-to-end creator delivery workflow", () => {
  it("runs happy path steps 1→10 to completion", () => {
    const wf = createCreatorE2EWorkflow();
    wf.boot();

    const started = vi.fn();
    const completed = vi.fn();
    wf.kernel.events.subscribe("creator-e2e.workflow.started", started);
    wf.kernel.events.subscribe("creator-e2e.workflow.completed", completed);

    const { snapshot, run } = wf.runner.runAll(happyPathInput());

    expect(snapshot.status).toBe("completed");
    expect(snapshot.steps.map((s) => s.stepId)).toEqual([
      ...CREATOR_WORKFLOW_STEP_IDS,
    ]);
    expect(snapshot.steps.every((s) => s.status === "completed")).toBe(true);

    expect(wf.foundation.projects.get("proj-e2e-1")?.status).toBe("archived");
    expect(wf.foundation.archive.isArchived("project", "proj-e2e-1")).toBe(true);
    expect(run.context.packageId).toBeDefined();
    expect(run.context.exportJobId).toBeDefined();
    expect(wf.packages.get(run.context.packageId!)?.media).toHaveLength(1);
    expect(
      wf.foundation.exportQueue.get(run.context.exportJobId!)?.status,
    ).toBe("completed");
    expect(wf.workQueue.get(run.context.workQueueId!)?.itemIds.length).toBe(1);
    expect(started).toHaveBeenCalled();
    expect(completed).toHaveBeenCalled();
  });

  it("blocks when review is not approved", () => {
    const wf = createCreatorE2EWorkflow();
    wf.boot();

    const blocked = vi.fn();
    wf.kernel.events.subscribe("creator-e2e.workflow.blocked", blocked);

    const { snapshot, run } = wf.runner.runAll(
      happyPathInput({
        projectId: "proj-blocked-review",
        workspaceId: "ws-blocked-review",
        media: [
          {
            assetId: "asset-br",
            mediaId: "media-br",
            name: "Clip",
            kind: "video",
            formatId: "fmt-mp4",
            uri: "mem://br.mp4",
          },
        ],
        review: {
          openedBy: "alice",
          reviewerId: "bob",
          autoApprove: false,
        },
      }),
    );

    expect(snapshot.status).toBe("blocked");
    expect(
      snapshot.steps.find((s) => s.stepId === "review-readiness")?.status,
    ).toBe("blocked");
    expect(run.context.blockedReason).toMatch(/not approved/i);
    expect(wf.foundation.projects.get("proj-blocked-review")?.status).toBe(
      "active",
    );
    expect(blocked).toHaveBeenCalled();
  });

  it("blocks when media validation fails", () => {
    const wf = createCreatorE2EWorkflow();
    wf.boot();

    const { snapshot } = wf.runner.runAll(
      happyPathInput({
        projectId: "proj-bad-media",
        workspaceId: "ws-bad-media",
        media: [
          {
            assetId: "asset-bad",
            mediaId: "media-bad",
            name: "Bad Clip",
            kind: "video",
            formatId: "fmt-unknown-xyz",
            uri: "mem://bad.mp4",
          },
        ],
      }),
    );

    expect(snapshot.status).toBe("blocked");
    expect(
      snapshot.steps.find((s) => s.stepId === "validate-media")?.status,
    ).toBe("blocked");
    expect(
      snapshot.steps.find((s) => s.stepId === "generate-deliverable")?.status,
    ).toBe("pending");
  });
});
