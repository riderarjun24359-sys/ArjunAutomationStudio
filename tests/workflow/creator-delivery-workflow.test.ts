import { describe, expect, it } from "vitest";
import { createCreatorE2EWorkflow } from "../../src/creator-e2e-workflow/creator-e2e-workflow.js";
import { CREATOR_WORKFLOW_STEP_IDS } from "../../src/creator-workflow/types.js";
import { assertCanonicalStepOrder } from "../../src/creator-e2e-workflow/workflow-definition/workflow-definition.js";

describe("Workflow verification — creator delivery", () => {
  it("defines the canonical 10-step order", () => {
    const wf = createCreatorE2EWorkflow();
    wf.boot();
    assertCanonicalStepOrder(wf.definition.steps);
    expect(wf.definition.steps).toEqual([...CREATOR_WORKFLOW_STEP_IDS]);
    expect(wf.definition.next("create-project")).toBe("import-media");
    expect(wf.definition.next("archive-project")).toBeUndefined();
    expect(wf.definition.requires("validate-media")).toEqual([
      "create-project",
      "import-media",
    ]);
  });

  it("guards out-of-order step entry", () => {
    const wf = createCreatorE2EWorkflow();
    wf.boot();
    const run = wf.runner.start({
      projectId: "p-guard",
      projectName: "Guard",
      workspaceId: "ws-guard",
      media: [
        {
          assetId: "a1",
          mediaId: "m1",
          name: "Clip",
          kind: "video",
          formatId: "fmt-mp4",
          uri: "mem://a.mp4",
        },
      ],
      review: {
        openedBy: "alice",
        reviewerId: "bob",
        autoApprove: true,
      },
    });

    expect(run.machine.canEnter("validate-media").ok).toBe(false);
    expect(run.machine.canEnter("create-project").ok).toBe(true);
  });

  it("failure path when no media provided", () => {
    const wf = createCreatorE2EWorkflow();
    wf.boot();
    const { snapshot } = wf.runner.runAll({
      projectId: "p-fail",
      projectName: "Fail",
      workspaceId: "ws-fail",
      media: [],
      review: { openedBy: "a", reviewerId: "b" },
    });
    expect(snapshot.status).toBe("failed");
    expect(snapshot.steps.find((s) => s.stepId === "import-media")?.status).toBe(
      "failed",
    );
  });
});
