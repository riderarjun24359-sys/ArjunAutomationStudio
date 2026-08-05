import { describe, expect, it } from "vitest";
import {
  createProjectOlympus,
  createStudioUnification,
  OLYMPUS_IMPROVEMENT_IDS,
  OLYMPUS_PHASE_FLAG,
  OLYMPUS_VERSION,
} from "../../../src/olympus/index.js";

describe("Olympus unit — unification adapters", () => {
  it("createStudioUnification alias matches composition root", () => {
    const olympus = createStudioUnification();
    olympus.boot();
    expect(olympus.version).toBe(OLYMPUS_VERSION);
    expect(olympus.improvementIds).toHaveLength(30);
    expect(OLYMPUS_IMPROVEMENT_IDS).toContain("unified-search");
  });

  it("click budget and workflow speed policies evaluate", () => {
    const olympus = createProjectOlympus();
    expect(olympus.clickBudget.evaluate("switch-workspace", 1).ok).toBe(true);
    expect(olympus.clickBudget.evaluate("switch-workspace", 3).ok).toBe(false);
    expect(olympus.workflowSpeed.withinTarget("search-then-open", 2)).toBe(true);
  });

  it("onboarding progress tracks required steps", () => {
    const olympus = createProjectOlympus({
      creatorExperienceModule: "creator-experience",
    });
    expect(olympus.onboarding.creatorExperienceModule).toBe(
      "creator-experience",
    );
    olympus.onboarding.complete("boot-shell");
    olympus.onboarding.complete("open-project");
    olympus.onboarding.complete("try-search");
    olympus.onboarding.complete("try-command");
    expect(olympus.onboarding.isComplete()).toBe(true);
  });
});

describe("Olympus unit — feature flag", () => {
  it("registers olympus.sprint.x4 on boot", () => {
    const olympus = createProjectOlympus();
    olympus.boot();
    expect(olympus.kernel.featureFlags.isEnabled(OLYMPUS_PHASE_FLAG)).toBe(
      true,
    );
  });
});
