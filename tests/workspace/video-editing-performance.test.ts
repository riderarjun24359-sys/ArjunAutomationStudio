import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

/**
 * Performance verification thresholds (logical in-memory ops, CI-friendly).
 * Documented for Sprint 18 — place/trim/split on dozens of clips within bound.
 */
export const PERF_THRESHOLDS = {
  /** Place N clips wall time (snapshot undo per op; CI-friendly bound) */
  placeClipsMs: 2_000,
  /** Trim N clips wall time */
  trimClipsMs: 2_000,
  /** Split N/2 clips wall time */
  splitClipsMs: 3_000,
  /** Clip count exercised */
  clipCount: 40,
} as const;

describe("Video editing performance verification", () => {
  it(`places/trims/splits ${PERF_THRESHOLDS.clipCount} clips within thresholds`, () => {
    const ve = createVideoEditingWorkspace();
    ve.boot();
    ve.foundation.projects.create({ id: "p1", name: "Perf" });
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
      descriptor: { uri: "mem://src.mp4", durationMs: 120_000 },
    });
    ve.openSession({
      sessionId: "s1",
      workspaceId: "ve-perf",
      projectId: "p1",
      timelineId: "tl1",
      createDefaultTracks: true,
    });

    const trackId = ve.tracks.list()[0]!.id;
    const n = PERF_THRESHOLDS.clipCount;

    const tPlace0 = performance.now();
    for (let i = 0; i < n; i += 1) {
      ve.clips.place({
        id: `c${i}`,
        trackId,
        mediaId: "m1",
        startMs: i * 1000,
        mediaDurationMs: 800,
      });
    }
    const placeMs = performance.now() - tPlace0;
    expect(placeMs).toBeLessThan(PERF_THRESHOLDS.placeClipsMs);

    const tTrim0 = performance.now();
    for (let i = 0; i < n; i += 1) {
      ve.trim.trim(`c${i}`, 50, 750);
    }
    const trimMs = performance.now() - tTrim0;
    expect(trimMs).toBeLessThan(PERF_THRESHOLDS.trimClipsMs);

    // Split every other clip at midpoint (on original start+400 before ripple complexity)
    // Re-list current clips after trims
    const toSplit = ve.clips
      .list()
      .filter((_, idx) => idx % 2 === 0)
      .slice(0, Math.floor(n / 2));

    const tSplit0 = performance.now();
    for (const clip of toSplit) {
      const mid =
        clip.startMs + Math.floor((clip.outPointMs - clip.inPointMs) / 2);
      ve.split.splitAtPlayhead(clip.id, mid);
    }
    const splitMs = performance.now() - tSplit0;
    expect(splitMs).toBeLessThan(PERF_THRESHOLDS.splitClipsMs);

    expect(ve.clips.list().length).toBeGreaterThan(n);
  });
});
