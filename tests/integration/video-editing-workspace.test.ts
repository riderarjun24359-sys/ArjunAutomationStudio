import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

describe("Video editing workspace integration", () => {
  it("boots shell + foundations and opens an editing session", () => {
    const ve = createVideoEditingWorkspace();
    expect(ve.lifecycle).toBe("created");
    ve.boot();
    expect(ve.lifecycle).toBe("booted");
    expect(ve.shell.lifecycle).toBe("booted");
    expect(ve.foundation.lifecycle).toBe("booted");
    expect(ve.mediaEngine.lifecycle).toBe("booted");
    expect(ve.kernel.featureFlags.isEnabled("video-editing.workspace")).toBe(
      true,
    );

    ve.foundation.projects.create({ id: "p1", name: "P" });
    const session = ve.openSession({
      sessionId: "s1",
      workspaceId: "ve-ws",
      projectId: "p1",
      timelineId: "tl1",
    });
    expect(session.timelineId).toBe("tl1");
    expect(ve.tracks.list().length).toBeGreaterThanOrEqual(2);

    const report = ve.verification.verify(ve);
    expect(report.ok, JSON.stringify(report.findings, null, 2)).toBe(true);
  });

  it("emits edit events on the kernel event bus", () => {
    const ve = createVideoEditingWorkspace();
    ve.boot();
    ve.foundation.projects.create({ id: "p1", name: "P" });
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
      workspaceId: "ve-ws",
      projectId: "p1",
      timelineId: "tl1",
    });

    const placed: string[] = [];
    ve.kernel.events.subscribe("video-editing.clip.placed", (p) => {
      placed.push(p.clipId);
    });
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 1000,
    });
    expect(placed).toEqual(["c1"]);
  });

  it("shuts down cleanly", () => {
    const ve = createVideoEditingWorkspace();
    ve.boot();
    ve.foundation.projects.create({ id: "p1", name: "P" });
    ve.openSession({
      sessionId: "s1",
      workspaceId: "ve-ws",
      projectId: "p1",
      timelineId: "tl1",
    });
    ve.closeSession();
    ve.shutdown("done");
    expect(ve.lifecycle).toBe("shutdown");
  });
});
