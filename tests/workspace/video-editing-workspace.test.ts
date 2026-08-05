import { describe, expect, it } from "vitest";
import {
  VIDEO_EDITING_COMMAND_IDS,
  VIDEO_EDITING_PANEL_IDS,
} from "../../src/video-editing/types.js";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

describe("Video editing workspace registration & panels", () => {
  it("registers video-editing workspace kind and multi-panel layout", () => {
    const ve = createVideoEditingWorkspace();
    ve.boot();
    ve.foundation.projects.create({ id: "p1", name: "P" });
    ve.openSession({
      sessionId: "s1",
      workspaceId: "ve-panels",
      projectId: "p1",
      timelineId: "tl1",
    });

    const ws = ve.shell.workspaces.get("ve-panels");
    expect(ws?.kind).toBe("video-editing");

    const openPanels = ve.shell.panels.list("ve-panels", "open");
    expect(openPanels.map((p) => p.id).sort()).toEqual(
      Object.values(VIDEO_EDITING_PANEL_IDS).slice().sort(),
    );

    const leaves = ve.shell.layout.listLeaves("ve-panels");
    expect(leaves.length).toBeGreaterThanOrEqual(2);

    const focused = ve.shell.panels.getFocused("ve-panels");
    expect(focused?.id).toBe(VIDEO_EDITING_PANEL_IDS.timeline);

    for (const id of Object.values(VIDEO_EDITING_COMMAND_IDS)) {
      expect(ve.shell.commands.get(id)).toBeDefined();
    }

    expect(ve.shell.shortcuts.get("ve.undo")?.commandId).toBe(
      VIDEO_EDITING_COMMAND_IDS.undo,
    );
    expect(ve.shell.shortcuts.get("ve.split")?.commandId).toBe(
      VIDEO_EDITING_COMMAND_IDS.split,
    );
  });

  it("passes dedicated workspace verification suite", () => {
    const ve = createVideoEditingWorkspace();
    ve.boot();
    ve.foundation.projects.create({ id: "p1", name: "P" });
    ve.openSession({
      sessionId: "s1",
      workspaceId: "ve-verify",
      projectId: "p1",
      timelineId: "tl1",
    });
    const report = ve.verification.verify(ve);
    const failed = report.findings.filter((f) => !f.ok);
    expect(failed, JSON.stringify(failed)).toEqual([]);
    expect(report.ok).toBe(true);
  });
});
