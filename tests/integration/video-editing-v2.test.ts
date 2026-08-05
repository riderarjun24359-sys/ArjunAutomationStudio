import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

describe("Video editing workspace V2 integration", () => {
  it("boots with v2 feature flag and verifies workspace", () => {
    const ve = createVideoEditingWorkspace();
    ve.boot();
    expect(ve.version).toBe("0.2.0");
    expect(
      ve.kernel.featureFlags.isEnabled("video-editing.workspace.v2"),
    ).toBe(true);

    ve.foundation.projects.create({ id: "p1", name: "P" });
    ve.openSession({
      sessionId: "s1",
      workspaceId: "ve-v2",
      projectId: "p1",
      timelineId: "tl1",
    });

    const report = ve.verification.verify(ve);
    expect(report.ok, JSON.stringify(report.findings, null, 2)).toBe(true);
    expect(
      report.findings.some((f) => f.id === "feature-flag-v2" && f.ok),
    ).toBe(true);
  });

  it("wires snapping, markers, recovery, and proxy services on session", async () => {
    const ve = createVideoEditingWorkspace({ backupIntervalMs: 10 });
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
      workspaceId: "ve-v2",
      projectId: "p1",
      timelineId: "tl1",
    });

    expect(ve.snapping.isEnabled()).toBe(true);
    ve.markers.add({ id: "m", timeMs: 250 });
    expect(ve.markers.list()).toHaveLength(1);
    expect(ve.recovery.list("session").length).toBeGreaterThan(0);
    await ve.proxyWorkflow.ensureProxy("m1");
    expect(ve.proxyWorkflow.resolveProxyMediaId("m1")).toBeDefined();
    ve.recovery.tick(100);
    expect(ve.recovery.list("backup").length).toBeGreaterThan(0);
  });

  it("registers v2 commands and keyboard bindings", () => {
    const ve = createVideoEditingWorkspace();
    ve.boot();
    ve.foundation.projects.create({ id: "p1", name: "P" });
    ve.openSession({
      sessionId: "s1",
      workspaceId: "ve-v2",
      projectId: "p1",
      timelineId: "tl1",
    });
    expect(ve.shell.commands.get("video-editing.add-marker")).toBeDefined();
    expect(ve.shell.commands.get("video-editing.slip")).toBeDefined();
    expect(ve.shell.shortcuts.get("ve.marker")).toBeDefined();
    expect(ve.keyboard.listBound(ve.shell).length).toBeGreaterThan(10);
  });
});
