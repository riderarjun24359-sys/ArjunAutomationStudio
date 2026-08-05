import { describe, expect, it } from "vitest";
import { createCreatorExperienceExcellence } from "../../src/creator-experience/index.js";
import { createStudioIntelligenceLayer } from "../../src/studio-intelligence/index.js";
import { CEX_MODULE_IDS, CEX_SPRINT_FLAG, CEX_VERSION } from "../../src/creator-experience/types.js";

describe("Creator Experience Excellence Sprint X.3 integration", () => {
  it("boots 30 modules with feature flag and health", () => {
    const cex = createCreatorExperienceExcellence();
    cex.boot();
    expect(cex.version).toBe(CEX_VERSION);
    expect(cex.lifecycle).toBe("booted");
    expect(cex.modules).toHaveLength(30);
    expect(cex.kernel.featureFlags.isEnabled(CEX_SPRINT_FLAG)).toBe(true);
    expect(cex.verify().ok).toBe(true);
    expect(cex.kernel.health.listComponents()).toContain("creator-experience");
  });

  it("runs a reduced-click creator path: sample → setup → checklist → wizard", () => {
    const cex = createCreatorExperienceExcellence();
    cex.boot();

    const sample = cex.sampleProjects.open("sample-social-reel");
    expect(sample?.estimatedClicksSaved).toBeGreaterThan(0);

    const { result, action } = cex.oneClickSetup.setup({
      name: "Reel Project",
      templateId: "qs-yt-16x9",
    });
    expect(action.kind).toBe("setup_project");

    const checklist = cex.projectChecklists.create(result.projectId);
    for (const item of checklist.items) {
      if (!item.optional) cex.projectChecklists.toggleItem(checklist.id, item.id);
    }
    expect(cex.projectChecklists.progress(checklist.id).percent).toBeGreaterThan(
      50,
    );

    cex.deliverableWizard.start(result.projectId);
    cex.deliverableWizard.select("format", "mp4");
    cex.deliverableWizard.select("quality", "1080p");
    while (!cex.deliverableWizard.state()?.complete) {
      cex.deliverableWizard.next();
    }
    expect(cex.deliverableWizard.state()?.complete).toBe(true);

    const success = cex.success.celebrate({
      title: "Deliverable ready",
      message: "Exported with fewer clicks.",
    });
    expect(success.moment.celebrateLightly).toBe(true);
  });

  it("integrates optionally with SIL without blocking", () => {
    const sil = createStudioIntelligenceLayer();
    const cex = createCreatorExperienceExcellence({
      kernel: sil.kernel,
      studioIntelligence: sil,
    });
    sil.boot();
    cex.boot();

    sil.analyze({
      project: {
        projectId: "p1",
        name: "Demo",
        milestonesTotal: 2,
        milestonesCompleted: 0,
        deliverablesTotal: 1,
        deliverablesReady: 0,
        tasksOpen: 5,
        tasksCompleted: 0,
        pendingReviews: 1,
        completedReviews: 0,
        exportJobsQueued: 0,
        exportJobsCompleted: 0,
        workspacesActive: ["video"],
      },
    });

    const mirrored = cex.syncSilSuggestions();
    expect(mirrored.every((t) => t.dismissible && !t.blocking)).toBe(true);
    for (const t of mirrored) cex.dismissTip(t.id);
    expect(
      cex.listTips({
        status: "active",
        domain: "help",
      }).filter((t) => t.sourceModule === CEX_MODULE_IDS.workflowAssistant),
    ).toHaveLength(0);
  });

  it("shuts down cleanly", () => {
    const cex = createCreatorExperienceExcellence();
    cex.boot();
    cex.shutdown("test");
    expect(cex.lifecycle).toBe("shutdown");
  });
});
