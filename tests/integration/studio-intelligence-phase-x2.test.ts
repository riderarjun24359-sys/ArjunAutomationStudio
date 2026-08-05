import { describe, expect, it } from "vitest";
import { createUnifiedCreativeProject } from "../../src/unified-creative-project/unified-creative-project.js";
import {
  createSIL,
  createStudioIntelligenceLayer,
  SIL_PHASE_FLAG,
  SIL_VERSION,
} from "../../src/studio-intelligence/index.js";

describe("Studio Intelligence Layer Phase X.2 integration", () => {
  it("boots with UCP kernel and registers services", () => {
    const ucp = createUnifiedCreativeProject();
    const sil = createStudioIntelligenceLayer({ unifiedProject: ucp });
    sil.boot();
    expect(sil.lifecycle).toBe("booted");
    expect(sil.version).toBe(SIL_VERSION);
    expect(sil.kernel.featureFlags.isEnabled(SIL_PHASE_FLAG)).toBe(true);
    expect(sil.kernel.services.has("studio-intelligence.layer")).toBe(true);
    expect(sil.verify().ok).toBe(true);
    expect(sil.modules).toHaveLength(30);
  });

  it("createSIL alias matches composition root", () => {
    const sil = createSIL();
    sil.boot();
    expect(sil.policy.humanFinalControl).toBe(true);
    expect(sil.a11y.suggestionLiveRegion()).toBe("polite");
  });

  it("analyze is non-blocking and suggestions are dismissible", () => {
    const sil = createStudioIntelligenceLayer();
    sil.boot();
    const events: string[] = [];
    sil.kernel.events.subscribe(
      "studio-intelligence.suggestion.proposed",
      () => {
        events.push("proposed");
      },
    );
    sil.kernel.events.subscribe(
      "studio-intelligence.suggestion.dismissed",
      () => {
        events.push("dismissed");
      },
    );

    const result = sil.analyze({
      project: {
        projectId: "proj-1",
        name: "Campaign",
        deadlineAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        milestonesTotal: 3,
        milestonesCompleted: 0,
        deliverablesTotal: 2,
        deliverablesReady: 0,
        tasksOpen: 8,
        tasksCompleted: 1,
        pendingReviews: 2,
        completedReviews: 0,
        exportJobsQueued: 0,
        exportJobsCompleted: 0,
        workspacesActive: ["video", "audio"],
      },
      assets: [
        { id: "a1", name: "hero.mp4", kind: "video", contentHash: "x" },
        { id: "a2", name: "hero-copy.mp4", kind: "video", contentHash: "x" },
        { id: "a3", name: "Bad Name", kind: "image", missing: true },
      ],
      activities: [
        { action: "split", count: 12 },
        { action: "export", count: 3 },
      ],
      creator: {
        creatorId: "creator-1",
        handle: "aria",
        portfolioItemCount: 0,
        publishedListings: 0,
        certifications: [],
        skills: ["video"],
      },
      brandTokens: ["brand.primary"],
      activeWorkspace: "video",
    });

    expect(result.moduleIds).toHaveLength(30);
    expect(result.suggestions.every((s) => s.dismissible && !s.blocking)).toBe(
      true,
    );
    expect(sil.policy.isAssistanceOptional()).toBe(true);

    const first = result.suggestions[0];
    expect(first).toBeDefined();
    if (first) {
      const dismissed = sil.dismiss(first.id);
      expect(dismissed?.status).toBe("dismissed");
    }
    expect(events).toContain("proposed");
    expect(events).toContain("dismissed");
  });

  it("emits lifecycle events without forcing UI", () => {
    const sil = createStudioIntelligenceLayer();
    let booted = false;
    sil.kernel.events.subscribe("studio-intelligence.booted", (p) => {
      booted = true;
      expect(p.moduleCount).toBe(30);
    });
    sil.boot();
    expect(booted).toBe(true);
    sil.shutdown("test");
    expect(sil.lifecycle).toBe("shutdown");
  });
});
