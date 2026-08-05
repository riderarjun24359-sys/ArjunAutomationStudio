import { describe, expect, it, vi } from "vitest";
import { createCreatorE2EWorkflow } from "../../src/creator-e2e-workflow/creator-e2e-workflow.js";

describe("Creator E2E Workflow integration", () => {
  it("boots kernel + shell + foundations + workflow with services and health", async () => {
    const wf = createCreatorE2EWorkflow();
    const onBoot = vi.fn();
    wf.kernel.events.subscribe("creator-e2e.booted", onBoot);

    wf.boot();

    expect(wf.lifecycle).toBe("booted");
    expect(wf.kernel.lifecycle).toBe("booted");
    expect(wf.shell.lifecycle).toBe("booted");
    expect(wf.foundation.lifecycle).toBe("booted");
    expect(wf.mediaEngine.lifecycle).toBe("booted");
    expect(wf.collaboration.lifecycle).toBe("booted");
    expect(wf.creatorWorkflow.lifecycle).toBe("booted");
    expect(onBoot).toHaveBeenCalledWith({ version: wf.version });

    expect(wf.kernel.services.has("creator-e2e.workflow")).toBe(true);
    expect(wf.kernel.services.has("creator-e2e.runner")).toBe(true);
    expect(wf.kernel.featureFlags.isEnabled("creator-e2e.workflow")).toBe(true);
    expect(
      wf.kernel.modules
        .get("M0")
        ?.capabilities.some((c) => c.id === "e2e-creator-workflow"),
    ).toBe(true);

    const health = await wf.kernel.checkHealth();
    expect(health.status).toBe("healthy");
    expect(
      health.components.some((c) => c.componentId === "creator-e2e-workflow"),
    ).toBe(true);
  });

  it("advances a run step-by-step through create-project and import-media", () => {
    const wf = createCreatorE2EWorkflow();
    wf.boot();

    const run = wf.runner.start({
      projectId: "p-int",
      projectName: "Integration",
      workspaceId: "ws-int",
      media: [
        {
          assetId: "a-int",
          mediaId: "m-int",
          name: "Clip",
          kind: "video",
          formatId: "fmt-mp4",
          uri: "mem://int.mp4",
        },
      ],
      review: { openedBy: "alice", reviewerId: "bob", autoApprove: true },
    });

    let snap = wf.runner.advance(run.runId);
    expect(snap.steps.find((s) => s.stepId === "create-project")?.status).toBe(
      "completed",
    );
    expect(wf.foundation.projects.has("p-int")).toBe(true);

    snap = wf.runner.advance(run.runId);
    expect(snap.steps.find((s) => s.stepId === "import-media")?.status).toBe(
      "completed",
    );
    expect(wf.mediaEngine.media.has("m-int")).toBe(true);
  });
});
