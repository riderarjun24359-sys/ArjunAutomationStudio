import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

export const MEMORY_THRESHOLDS = {
  clipCount: 2_000,
  smartCacheMaxEntries: 32,
  /** Logical estimate should stay under this after trim */
  maxEstimatedBytesAfterTrim: 50 * 1024 * 1024,
} as const;

describe("Video editing memory benchmarks", () => {
  it("keeps smart cache within limits and reports pressure", () => {
    const ve = createVideoEditingWorkspace({ autosaveIntervalMs: 60_000 });
    ve.boot();
    ve.foundation.projects.create({ id: "p-mem", name: "Mem" });
    ve.foundation.assets.register({
      id: "a1",
      projectId: "p-mem",
      name: "Src",
      kind: "video",
    });
    ve.mediaEngine.media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      descriptor: { uri: "mem://src.mp4", durationMs: 10_000 },
    });
    ve.openSession({
      sessionId: "s-mem",
      workspaceId: "ve-mem",
      projectId: "p-mem",
      timelineId: "tl-mem",
    });

    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.placeMany(
      Array.from({ length: MEMORY_THRESHOLDS.clipCount }, (_, i) => ({
        id: `c${i}`,
        trackId,
        mediaId: "m1",
        startMs: i * 20,
        mediaDurationMs: 15,
      })),
    );
    ve.optimizer.rebuildIndex();

    const overfill = ve.smartCache.maxEntries() + 40;
    for (let i = 0; i < overfill; i += 1) {
      ve.smartCache.set({
        key: `meta:m-${i}`,
        mediaId: "m1",
        kind: "metadata",
        bytes: 2048,
        value: { i },
      });
    }
    expect(ve.smartCache.stats().entries).toBeLessThanOrEqual(
      ve.smartCache.maxEntries(),
    );
    expect(ve.smartCache.stats().evictions).toBeGreaterThan(0);

    const pressure = ve.memory.assessPressure({
      undoDepth: ve.undoRedo.canUndo() ? 10 : 0,
      recoveryCount: ve.recovery.list().length,
      waveformCount: 10,
      mediaCacheCount: ve.smartCache.stats().entries,
      clipCount: ve.optimizer.clipCount(),
    });
    expect(pressure.estimatedBytes).toBeLessThan(
      MEMORY_THRESHOLDS.maxEstimatedBytesAfterTrim,
    );
    expect(pressure.advice.length).toBeGreaterThan(0);

    ve.smartCache.evictUntilBytes(16 * 1024);
    expect(ve.smartCache.stats().totalBytes).toBeLessThanOrEqual(16 * 1024);
  });
});
