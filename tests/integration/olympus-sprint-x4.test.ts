import { describe, expect, it } from "vitest";
import { createCreatorExperienceExcellence } from "../../src/creator-experience/index.js";
import { createStudioIntelligenceLayer } from "../../src/studio-intelligence/index.js";
import {
  createProjectOlympus,
  OLYMPUS_SERVICE_IDS,
  OLYMPUS_VERSION,
} from "../../src/olympus/index.js";

describe("Project Olympus Sprint X.4 integration", () => {
  it("boots and verifies with unified shell+foundation", () => {
    const olympus = createProjectOlympus();
    olympus.boot();
    expect(olympus.lifecycle).toBe("booted");
    expect(olympus.version).toBe(OLYMPUS_VERSION);
    expect(olympus.verify().ok).toBe(true);
    expect(olympus.kernel.services.has(OLYMPUS_SERVICE_IDS.foundation)).toBe(
      true,
    );
  });

  it("unifies search/nav/commands without duplicate registries", () => {
    const olympus = createProjectOlympus();
    olympus.boot();
    const identity = olympus.unificationIdentity();
    expect(identity.singleCommandRegistry).toBe(true);
    expect(identity.singleNavigationRegistry).toBe(true);
    expect(identity.singleNotificationCenter).toBe(true);
    expect(identity.duplicateSurfaces).toEqual([]);
    expect(olympus.commands.isCanonical(olympus.shell.commands)).toBe(true);
    expect(olympus.navigation.isCanonical(olympus.shell.navigation)).toBe(
      true,
    );

    const hits = olympus.search.search({ text: "olympus", limit: 10 });
    expect(hits.some((h) => h.kind === "command" && h.id === "olympus.help")).toBe(
      true,
    );
  });

  it("composes with SIL and Creator Experience (X.3)", () => {
    const sil = createStudioIntelligenceLayer();
    const cex = createCreatorExperienceExcellence({
      kernel: sil.kernel,
      studioIntelligence: sil,
    });
    const olympus = createProjectOlympus({
      sil,
      creatorExperience: cex,
      shell: undefined,
    });
    // share kernel via sil/cex — olympus creates shell on sil.kernel
    const olympus2 = createProjectOlympus({
      sil,
      creatorExperience: cex,
    });
    olympus2.boot();
    expect(olympus2.sil?.version).toBeDefined();
    expect(olympus2.creatorExperience?.version).toBeDefined();
    expect(olympus2.onboarding.creatorExperienceModule).toBe(
      "creator-experience",
    );
    expect(olympus2.verify().ok).toBe(true);
    void olympus;
  });

  it("runs quality + creator audits with docs present", () => {
    const olympus = createProjectOlympus();
    olympus.boot();
    const reports = olympus.runAudits([
      "architecture/SPRINT_X4_PROJECT_OLYMPUS/README.md",
      "architecture/SPRINT_X4_PROJECT_OLYMPUS/IMPROVEMENT_INDEX.md",
      "architecture/SPRINT_X4_PROJECT_OLYMPUS/PRODUCT_READINESS.md",
      "architecture/SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/README.md",
    ]);
    expect(reports).toHaveLength(10);
    expect(reports.every((r) => r.passed)).toBe(true);
  });
});
