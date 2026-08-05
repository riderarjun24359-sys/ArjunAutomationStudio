import { describe, expect, it } from "vitest";
import { createCreatorEconomyFoundation } from "../../src/creator-economy/creator-economy-foundation.js";
import { createUnifiedCreativeProject } from "../../src/unified-creative-project/unified-creative-project.js";
import { createStudioIntelligenceLayer } from "../../src/studio-intelligence/index.js";

describe("Studio Intelligence Layer Phase X.2 e2e creator lifecycle", () => {
  it("assists creators without blocking the lifecycle", () => {
    const ucp = createUnifiedCreativeProject();
    const economy = createCreatorEconomyFoundation({ unifiedProject: ucp });
    const sil = createStudioIntelligenceLayer({
      unifiedProject: ucp,
      kernel: ucp.kernel,
    });

    ucp.boot();
    economy.boot();
    sil.boot();

    expect(sil.verify().ok).toBe(true);
    expect(economy.verify().ok).toBe(true);

    const profile = economy.profiles.create({
      handle: "sil-creator",
      displayName: "SIL Creator",
      actorId: "actor-sil-1",
    });

    const result = sil.analyze({
      project: {
        projectId: "lifecycle-1",
        name: "Creator Delivery",
        deadlineAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        milestonesTotal: 2,
        milestonesCompleted: 1,
        deliverablesTotal: 2,
        deliverablesReady: 1,
        tasksOpen: 3,
        tasksCompleted: 4,
        pendingReviews: 1,
        completedReviews: 0,
        exportJobsQueued: 0,
        exportJobsCompleted: 0,
        workspacesActive: ["video", "design"],
      },
      assets: [
        { id: "v1", name: "main_cut.mp4", kind: "video" },
        { id: "d1", name: "thumbnail", kind: "design", tags: [] },
      ],
      activities: [{ action: "export", count: 4 }],
      creator: {
        creatorId: profile.id,
        handle: profile.handle,
        portfolioItemCount: 0,
        publishedListings: 0,
        certifications: [],
        skills: ["video"],
        level: "newcomer",
      },
      activeWorkspace: "video",
    });

    // Non-blocking: work continues regardless of suggestions
    expect(result.suggestions.every((s) => s.blocking === false)).toBe(true);
    expect(sil.policy.noMandatoryAi).toBe(true);

    for (const s of result.suggestions) {
      sil.dismiss(s.id);
    }
    expect(sil.listSuggestions({ status: "active" })).toHaveLength(0);

    // Human remains in control: creator economy ops still succeed after dismissals
    const item = economy.addPortfolioFromUnifiedProject({
      creatorId: profile.id,
      title: "Lifecycle piece",
      workspaceKind: "video",
    });
    expect(item.creatorId).toBe(profile.id);
  });
});
