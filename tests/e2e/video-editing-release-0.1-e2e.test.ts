import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

/**
 * End-to-end Release 0.1 creator session: open → bulk edit → cache → autosave → restore → feedback.
 */
describe("Video editing Release 0.1 e2e workflow", () => {
  it("completes a hardened beta editing session", async () => {
    const ve = createVideoEditingWorkspace({
      autosaveIntervalMs: 100,
      backupIntervalMs: 200,
    });
    ve.boot();
    ve.foundation.projects.create({ id: "p1", name: "E2E Beta" });
    ve.foundation.assets.register({
      id: "a1",
      projectId: "p1",
      name: "A-roll",
      kind: "video",
    });
    ve.mediaEngine.media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      descriptor: { uri: "mem://a.mp4", durationMs: 20_000 },
    });

    ve.openSession({
      sessionId: "s-e2e",
      workspaceId: "ve-e2e",
      projectId: "p1",
      timelineId: "tl1",
    });

    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.placeMany(
      Array.from({ length: 200 }, (_, i) => ({
        id: `c${i}`,
        trackId,
        mediaId: "m1",
        startMs: i * 100,
        mediaDurationMs: 80,
      })),
    );
    ve.optimizer.rebuildIndex();
    ve.backgroundCache.enqueueIndexRebuild();
    ve.backgroundCache.tick();

    ve.assetLoader.enqueue("m1");
    ve.assetLoader.tick(2);
    await ve.proxyWorkflow.ensureProxy("m1");
    expect(ve.smartCache.resolveMediaId("m1")).toContain("proxy");

    ve.autosave.saveNow("e2e");
    expect(ve.autosave.latestSafePayload()).toBeTruthy();
    ve.recovery.checkpoint("crash", "e2e");
    const serialized = ve.recovery.serialize();
    expect(ve.recovery.validateSession(serialized).ok).toBe(true);

    ve.feedback.submit({
      category: "bug",
      severity: "medium",
      message: "e2e probe",
      tags: ["e2e"],
    });
    const diag = ve.diagnostics.collect();
    expect(diag.summary).toBeDefined();

    const verify = ve.verification.verify(ve);
    expect(verify.ok).toBe(true);

    const beta = ve.verifyBetaReadiness();
    expect(beta.ok).toBe(true);

    ve.closeSession();
  });
});
