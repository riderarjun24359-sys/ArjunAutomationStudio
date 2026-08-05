import { describe, expect, it } from "vitest";
import { createStudioIntelligenceLayer } from "../../src/studio-intelligence/index.js";
import type { SilAssetRecord } from "../../src/studio-intelligence/types.js";

describe("Studio Intelligence Layer performance", () => {
  it("analyzes large asset sets under budget", () => {
    const sil = createStudioIntelligenceLayer();
    sil.boot();
    const assets: SilAssetRecord[] = Array.from({ length: 2000 }, (_, i) => ({
      id: `asset-${i}`,
      name: `clip_${i}.mp4`,
      kind: i % 3 === 0 ? "video" : i % 3 === 1 ? "audio" : "image",
      contentHash: `hash-${i % 50}`,
      folderPath: i % 10 === 0 ? "/" : `/bin/${i % 20}`,
      tags: i % 7 === 0 ? [] : [`t${i % 5}`],
    }));

    const started = performance.now();
    const result = sil.analyze({
      project: {
        projectId: "perf",
        name: "Perf",
        milestonesTotal: 5,
        milestonesCompleted: 2,
        deliverablesTotal: 3,
        deliverablesReady: 1,
        tasksOpen: 20,
        tasksCompleted: 10,
        pendingReviews: 1,
        completedReviews: 2,
        exportJobsQueued: 0,
        exportJobsCompleted: 1,
        workspacesActive: ["video", "audio", "design"],
      },
      assets,
      activities: [
        { action: "split", count: 40 },
        { action: "duplicate", count: 15 },
      ],
      creator: {
        creatorId: "c",
        portfolioItemCount: 2,
        publishedListings: 1,
        certifications: [],
        skills: ["video", "audio"],
      },
      activeWorkspace: "video",
    });
    const elapsed = performance.now() - started;

    expect(result.moduleIds).toHaveLength(30);
    expect(elapsed).toBeLessThan(1000);
  });
});
