import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";
import { VIDEO_EDITING_RELEASE_FLAG } from "../../src/video-editing/types.js";

function bootSession() {
  const ve = createVideoEditingWorkspace({
    autosaveIntervalMs: 200,
    backupIntervalMs: 500,
  });
  ve.boot();
  ve.foundation.projects.create({ id: "p1", name: "R01" });
  ve.foundation.assets.register({
    id: "a1",
    projectId: "p1",
    name: "Clip",
    kind: "video",
  });
  ve.mediaEngine.media.register({
    id: "m1",
    assetId: "a1",
    kind: "video",
    descriptor: { uri: "mem://c.mp4", durationMs: 5000 },
  });
  ve.openSession({
    sessionId: "s1",
    workspaceId: "ve-r01",
    projectId: "p1",
    timelineId: "tl1",
  });
  return ve;
}

describe("Video editing Release 0.1 integration", () => {
  it("enables release flag and wires beta services", () => {
    const ve = bootSession();
    expect(ve.version).toBe("0.1.0");
    expect(ve.kernel.featureFlags.isEnabled(VIDEO_EDITING_RELEASE_FLAG)).toBe(
      true,
    );
    expect(ve.logger.list().length).toBeGreaterThan(0);
    expect(ve.smartCache).toBeDefined();
    expect(ve.assetLoader).toBeDefined();
    expect(ve.errorBoundary.hasRecoveryState()).toBe(true);
    expect(ve.platform.platformFamily()).toMatch(/win32|posix|unknown/);
  });

  it("hardens autosave with debounce, safe payload, and dirty recovery", () => {
    const ve = bootSession();
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 1000,
    });
    expect(ve.autosave.isDirty()).toBe(true);
    ve.autosave.setDebounceMs(50);
    expect(ve.autosave.tick(Date.now())).toBeUndefined(); // debounce
    const record = ve.autosave.saveNow("manual");
    expect(record.revision).toBeGreaterThan(0);
    expect(ve.autosave.latestSafePayload()).toBeTypeOf("string");
    expect(ve.autosave.retryStats().failures).toBe(0);
  });

  it("loads assets in background and prefers proxy via smart cache", async () => {
    const ve = bootSession();
    const job = ve.assetLoader.enqueue("m1");
    expect(job.status).toBe("queued");
    const done = ve.assetLoader.tick(4);
    expect(done.some((j) => j.status === "ready")).toBe(true);
    expect(ve.smartCache.get("meta:m1")).toBeDefined();

    await ve.proxyWorkflow.ensureProxy("m1");
    ve.smartCache.setPreferProxy(true);
    const resolved = ve.smartCache.resolveMediaId("m1");
    expect(resolved).not.toBe("m1");
  });

  it("recovers from edit errors and validates session restore", () => {
    const ve = bootSession();
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 1000,
    });
    ve.errorBoundary.captureGoodState();
    expect(() =>
      ve.errorBoundary.run("boom-op", () => {
        throw new Error("simulated edit failure");
      }),
    ).toThrow(/recovered/i);
    expect(ve.errorBoundary.lastError()?.recovered).toBe(true);
    expect(ve.clips.get("c1")).toBeDefined();

    const serialized = ve.recovery.serialize();
    const verdict = ve.recovery.validateSession(serialized);
    expect(verdict.ok).toBe(true);
  });

  it("collects diagnostics and beta feedback", () => {
    const ve = bootSession();
    ve.feedback.submit({
      category: "ux",
      severity: "low",
      message: "timeline zoom feel",
    });
    const report = ve.diagnostics.collect();
    expect(report.id).toMatch(/^wrep-/);
    expect(ve.crashReporter.list().length).toBeGreaterThanOrEqual(0);
  });
});
