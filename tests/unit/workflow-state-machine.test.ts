import { describe, expect, it } from "vitest";
import { createStepCatalog } from "../../src/creator-workflow/step-catalog/step-catalog.js";
import { createWorkflowDefinition } from "../../src/creator-e2e-workflow/workflow-definition/workflow-definition.js";
import { createWorkflowStateMachine } from "../../src/creator-e2e-workflow/workflow-state-machine/workflow-state-machine.js";

describe("Workflow state machine", () => {
  it("enforces ordered step entry and completion", () => {
    const definition = createWorkflowDefinition(createStepCatalog());
    const machine = createWorkflowStateMachine({
      runId: "r1",
      definition,
    });

    expect(machine.canEnter("create-project").ok).toBe(false);
    machine.start();
    expect(machine.canEnter("import-media").ok).toBe(false);

    machine.beginStep("create-project");
    machine.completeStep("create-project", { projectId: "p1" });
    expect(machine.getStep("create-project")?.status).toBe("completed");

    expect(machine.canEnter("import-media").ok).toBe(true);
    expect(machine.canEnter("validate-media").ok).toBe(false);
  });

  it("blocks and fails steps", () => {
    const definition = createWorkflowDefinition(createStepCatalog());
    const machine = createWorkflowStateMachine({
      runId: "r2",
      definition,
    });
    machine.start();
    machine.beginStep("create-project");
    machine.blockStep("create-project", "not ready");
    expect(machine.snapshot().status).toBe("blocked");
    expect(machine.canEnter("import-media").ok).toBe(false);
  });
});
