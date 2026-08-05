import { describe, expect, it } from "vitest";
import { createStudioIntelligenceLayer } from "../../src/studio-intelligence/index.js";

describe("Studio Intelligence workflow — non-blocking lifecycle assistance", () => {
  it("supports create → analyze → dismiss → continue loop", () => {
    const sil = createStudioIntelligenceLayer();
    sil.boot();

    const pass1 = sil.analyze({
      project: {
        projectId: "wf-1",
        name: "Workflow",
        milestonesTotal: 2,
        milestonesCompleted: 0,
        deliverablesTotal: 1,
        deliverablesReady: 0,
        tasksOpen: 4,
        tasksCompleted: 0,
        pendingReviews: 0,
        completedReviews: 0,
        exportJobsQueued: 0,
        exportJobsCompleted: 0,
        workspacesActive: ["audio"],
      },
      assets: [{ id: "a", name: "voice.wav", kind: "audio" }],
      activeWorkspace: "audio",
    });

    expect(pass1.suggestions.length).toBeGreaterThan(0);
    const ids = pass1.suggestions.map((s) => s.id);
    for (const id of ids) sil.dismiss(id);

    const pass2 = sil.analyze({
      project: {
        projectId: "wf-1",
        name: "Workflow",
        milestonesTotal: 2,
        milestonesCompleted: 2,
        deliverablesTotal: 1,
        deliverablesReady: 1,
        tasksOpen: 0,
        tasksCompleted: 4,
        pendingReviews: 0,
        completedReviews: 1,
        exportJobsQueued: 1,
        exportJobsCompleted: 0,
        workspacesActive: ["audio"],
      },
      assets: [{ id: "a", name: "voice.wav", kind: "audio" }],
      activeWorkspace: "audio",
      creator: {
        creatorId: "c",
        portfolioItemCount: 1,
        publishedListings: 0,
        certifications: ["audio-fundamentals"],
        skills: ["audio"],
      },
    });

    // Still optional — never mandatory
    expect(sil.policy.isAssistanceOptional()).toBe(true);
    expect(pass2.moduleIds).toHaveLength(30);
  });
});
