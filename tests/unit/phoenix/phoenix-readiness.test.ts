import { describe, expect, it } from "vitest";
import { createCreatorEconomyFoundation } from "../../../src/creator-economy/index.js";
import { createCreatorExperienceExcellence } from "../../../src/creator-experience/index.js";
import { createProjectOlympus } from "../../../src/olympus/index.js";
import {
  createPhoenixReadinessGate,
  PHOENIX_PHASE_FLAG,
  PHOENIX_VERSION,
  PRODUCT_READINESS_LABEL,
} from "../../../src/phoenix/index.js";
import { createStudioIntelligenceLayer } from "../../../src/studio-intelligence/index.js";

describe("Project Phoenix readiness gate", () => {
  it("boots, evaluates Domain Platform V1.0 RC, and stays honest about UI", () => {
    const sil = createStudioIntelligenceLayer();
    const economy = createCreatorEconomyFoundation({
      kernel: sil.kernel,
    });
    const experience = createCreatorExperienceExcellence({
      kernel: sil.kernel,
      studioIntelligence: sil,
    });
    const olympus = createProjectOlympus({
      sil,
      creatorEconomy: economy,
      creatorExperience: experience,
    });

    sil.boot();
    economy.boot();
    experience.boot();
    olympus.boot();

    const gate = createPhoenixReadinessGate({
      kernel: sil.kernel,
      sil,
      creatorEconomy: economy,
      creatorExperience: experience,
      olympus,
    });
    gate.boot();

    expect(gate.version).toBe(PHOENIX_VERSION);
    expect(gate.productLabel).toBe(PRODUCT_READINESS_LABEL);
    expect(sil.kernel.featureFlags.isEnabled(PHOENIX_PHASE_FLAG)).toBe(true);

    const report = gate.evaluate();
    expect(report.ok).toBe(true);
    expect(report.programsCovered).toHaveLength(25);
    expect(report.score.maxScore).toBe(100);
    expect(report.score.score).toBeGreaterThanOrEqual(70);
    expect(report.score.score).toBeLessThan(100);
    expect(report.score.rubric.productUi).toBe(2);
    expect(report.issues.some((i) => i.code === "product_ui_not_claimed")).toBe(
      true,
    );
    expect(report.modules.every((m) => m.ok)).toBe(true);

    gate.shutdown();
  });
});
