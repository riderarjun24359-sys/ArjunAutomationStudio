import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

/**
 * Large project benchmarks — 10k+ clips path (Release 0.1).
 * Uses placeMany + indexed windowed queries.
 */
export const LARGE_PROJECT_THRESHOLDS = {
  clipCount: 10_000,
  /** Full 10k create + index (local/CI; generous for slow runners) */
  placeAndIndexMs: 15_000,
  /** 100 windowed queries across viewport */
  windowQueryBatchMs: 250,
  visibleQueryMs: 100,
} as const;

describe("Video editing large project (10k+ clips)", () => {
  it(`creates/indexes/queries ${LARGE_PROJECT_THRESHOLDS.clipCount} clips within thresholds`, () => {
    const ve = createVideoEditingWorkspace({ autosaveIntervalMs: 60_000 });
    ve.boot();
    ve.foundation.projects.create({ id: "p-large", name: "Large" });
    ve.foundation.assets.register({
      id: "a1",
      projectId: "p-large",
      name: "Src",
      kind: "video",
    });
    ve.mediaEngine.media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      descriptor: { uri: "mem://src.mp4", durationMs: 60_000 },
    });
    ve.openSession({
      sessionId: "s-large",
      workspaceId: "ve-large",
      projectId: "p-large",
      timelineId: "tl-large",
    });

    const trackId = ve.tracks.list()[0]!.id;
    const n = LARGE_PROJECT_THRESHOLDS.clipCount;
    const inputs = Array.from({ length: n }, (_, i) => ({
      id: `c${i}`,
      trackId,
      mediaId: "m1",
      startMs: i * 40,
      mediaDurationMs: 30,
    }));

    const t0 = performance.now();
    ve.clips.placeMany(inputs);
    ve.optimizer.rebuildIndex();
    const placeAndIndexMs = performance.now() - t0;
    expect(placeAndIndexMs).toBeLessThan(LARGE_PROJECT_THRESHOLDS.placeAndIndexMs);
    expect(ve.optimizer.clipCount()).toBe(n);

    const tVis = performance.now();
    for (let i = 0; i < 50; i += 1) {
      ve.optimizer.visibleClips({
        viewStartMs: 100_000,
        viewEndMs: 120_000,
      });
    }
    expect(performance.now() - tVis).toBeLessThan(
      LARGE_PROJECT_THRESHOLDS.visibleQueryMs,
    );

    const tWin = performance.now();
    for (let i = 0; i < 100; i += 1) {
      const page = ve.optimizer.queryWindow({
        viewStartMs: i * 1000,
        viewEndMs: i * 1000 + 5_000,
        limit: 50,
        offset: 0,
      });
      expect(page.clips.length).toBeLessThanOrEqual(50);
    }
    expect(performance.now() - tWin).toBeLessThan(
      LARGE_PROJECT_THRESHOLDS.windowQueryBatchMs,
    );

    // Lower bound is O(log n)
    const lb = ve.optimizer.lowerBound(trackId, 200_000);
    expect(lb).toBeGreaterThan(0);
    expect(lb).toBeLessThan(n);
  });
});
