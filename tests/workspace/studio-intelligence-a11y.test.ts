import { describe, expect, it } from "vitest";
import { createStudioIntelligenceLayer } from "../../src/studio-intelligence/index.js";

describe("Studio Intelligence Layer a11y contracts", () => {
  it("exposes polite live region and focus order", () => {
    const sil = createStudioIntelligenceLayer();
    sil.boot();
    expect(sil.a11y.suggestionLiveRegion()).toBe("polite");
    expect(sil.a11y.focusOrder()).toContain("sil-active-suggestions");
    expect(sil.a11y.focusOrder()).toContain("sil-dismiss");
    sil.a11y.setReducedMotion(true);
    expect(sil.a11y.reducedMotion()).toBe(true);
    expect(sil.a11y.lastAnnouncement()).toMatch(/optional/i);
  });

  it("attaches a11y metadata to every suggestion", () => {
    const sil = createStudioIntelligenceLayer();
    sil.boot();
    const { suggestions } = sil.analyze({
      project: {
        projectId: "p",
        name: "A11y",
        milestonesTotal: 1,
        milestonesCompleted: 0,
        deliverablesTotal: 1,
        deliverablesReady: 0,
        tasksOpen: 3,
        tasksCompleted: 0,
        pendingReviews: 1,
        completedReviews: 0,
        exportJobsQueued: 0,
        exportJobsCompleted: 0,
        workspacesActive: ["design"],
      },
      assets: [{ id: "img", name: "banner", kind: "image" }],
      activeWorkspace: "design",
    });
    expect(suggestions.length).toBeGreaterThan(0);
    for (const s of suggestions) {
      expect(s.a11y.ariaLabel.length).toBeGreaterThan(0);
      expect(s.a11y.dismissLabel.length).toBeGreaterThan(0);
      expect(s.a11y.polite).toBe(true);
      expect(["status", "note"]).toContain(s.a11y.role);
    }
  });
});
