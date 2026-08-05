import { describe, expect, it } from "vitest";
import { createCreatorEconomyFoundation } from "../../src/creator-economy/creator-economy-foundation.js";
import { createCreatorExperienceExcellence } from "../../src/creator-experience/index.js";
import { createStudioIntelligenceLayer } from "../../src/studio-intelligence/index.js";
import { createUnifiedCreativeProject } from "../../src/unified-creative-project/unified-creative-project.js";

describe("Creator Experience Excellence Sprint X.3 e2e smoke", () => {
  it("composes UCP + economy + SIL + CEX without interrupting creators", () => {
    const ucp = createUnifiedCreativeProject();
    const economy = createCreatorEconomyFoundation({ unifiedProject: ucp });
    const sil = createStudioIntelligenceLayer({
      unifiedProject: ucp,
      kernel: ucp.kernel,
    });
    const cex = createCreatorExperienceExcellence({
      unifiedProject: ucp,
      kernel: ucp.kernel,
      studioIntelligence: sil,
    });

    ucp.boot();
    economy.boot();
    sil.boot();
    cex.boot();

    expect(cex.verify().ok).toBe(true);
    expect(sil.verify().ok).toBe(true);

    const { result } = cex.oneClickSetup.setup({ name: "E2E Campaign" });
    cex.projectChecklists.create(result.projectId);
    cex.helpCenter.open("help-one-click");
    cex.workflowAssistant.advise("export");

    sil.analyze({
      project: {
        projectId: result.projectId,
        name: result.name,
        milestonesTotal: 1,
        milestonesCompleted: 0,
        deliverablesTotal: 1,
        deliverablesReady: 0,
        tasksOpen: 2,
        tasksCompleted: 0,
        pendingReviews: 0,
        completedReviews: 0,
        exportJobsQueued: 0,
        exportJobsCompleted: 0,
        workspacesActive: ["video", "design"],
      },
    });
    const tips = cex.syncSilSuggestions();
    expect(tips.every((t) => t.blocking === false)).toBe(true);

    const profile = economy.profiles.create({
      handle: "cex-creator",
      displayName: "CEX Creator",
      actorId: "actor-cex-1",
    });
    expect(profile.handle).toBe("cex-creator");

    for (const t of cex.listTips({ status: "active" })) {
      cex.dismissTip(t.id);
    }
    expect(cex.listTips({ status: "active" })).toHaveLength(0);
  });
});
