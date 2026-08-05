import { describe, expect, it } from "vitest";
import { createCreatorWorkflowFoundation } from "../../src/creator-workflow/creator-workflow-foundation.js";
import {
  CREATOR_WORKFLOW_STEP_IDS,
  createStepCatalog,
} from "../../src/creator-workflow/index.js";

describe("Creator workflow foundation (Sprint 16 scaffolding)", () => {
  it("exposes the canonical 10-step catalog in order", () => {
    const catalog = createStepCatalog();
    expect(catalog.orderedIds()).toEqual([...CREATOR_WORKFLOW_STEP_IDS]);
    expect(catalog.list()).toHaveLength(10);
    expect(catalog.get("archive-project")?.index).toBe(9);
  });

  it("boots and registers services", () => {
    const fw = createCreatorWorkflowFoundation();
    fw.boot();
    expect(fw.lifecycle).toBe("booted");
    expect(fw.kernel.services.has("creator-workflow.foundation")).toBe(true);
    expect(
      fw.kernel.featureFlags.isEnabled("creator-workflow.foundation"),
    ).toBe(true);
  });
});
