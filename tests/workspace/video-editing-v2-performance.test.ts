import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

/**
 * Sprint 19 performance benchmarks (logical in-memory ops, CI-friendly).
 */
export const V2_PERF_THRESHOLDS = {
  placeAndIndexMs: 2_500,
  visibleQueryMs: 50,
  waveformBatchMs: 500,
  snapBatchMs: 200,
  clipCount: 80,
} as const;

describe("Video editing V2 performance benchmarks", () => {
  it(`indexes and queries ${V2_PERF_THRESHOLDS.clipCount} clips within thresholds`, () => {
    const ve = createVideoEditingWorkspace();
    ve.boot();
    ve.foundation.projects.create({ id: "p1", name: "PerfV2" });
    ve.foundation.assets.register({
      id: "a1",
      projectId: "p1",
      name: "Src",
      kind: "video",
    });
    ve.mediaEngine.media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      descriptor: { uri: "mem://src.mp4", durationMs: 200_000 },
    });
    ve.openSession({
      sessionId: "s1",
      workspaceId: "ve-perf-v2",
      projectId: "p1",
      timelineId: "tl1",
    });

    const trackId = ve.tracks.list()[0]!.id;
    const n = V2_PERF_THRESHOLDS.clipCount;

    const t0 = performance.now();
    for (let i = 0; i < n; i += 1) {
      ve.clips.place({
        id: `c${i}`,
        trackId,
        mediaId: "m1",
        startMs: i * 1000,
        mediaDurationMs: 800,
      });
    }
    ve.optimizer.rebuildIndex();
    const placeAndIndexMs = performance.now() - t0;
    expect(placeAndIndexMs).toBeLessThan(V2_PERF_THRESHOLDS.placeAndIndexMs);

    const tQuery = performance.now();
    for (let i = 0; i < 100; i += 1) {
      ve.optimizer.visibleClips({
        viewStartMs: 10_000,
        viewEndMs: 20_000,
      });
    }
    const visibleQueryMs = performance.now() - tQuery;
    expect(visibleQueryMs).toBeLessThan(V2_PERF_THRESHOLDS.visibleQueryMs);

    const tSnap = performance.now();
    for (let i = 0; i < 200; i += 1) {
      ve.snapping.snap(10_000 + i);
    }
    const snapBatchMs = performance.now() - tSnap;
    expect(snapBatchMs).toBeLessThan(V2_PERF_THRESHOLDS.snapBatchMs);

    const tWave = performance.now();
    for (let i = 0; i < 10; i += 1) {
      ve.waveforms.generate(`m1-wave-${i}`, 5000);
    }
    const waveformBatchMs = performance.now() - tWave;
    expect(waveformBatchMs).toBeLessThan(V2_PERF_THRESHOLDS.waveformBatchMs);

    expect(ve.optimizer.indexSize()).toBeGreaterThanOrEqual(n);
  });
});
