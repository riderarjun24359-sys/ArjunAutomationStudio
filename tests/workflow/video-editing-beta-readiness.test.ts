import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

describe("Video editing beta readiness workflow", () => {
  it("passes Release 0.1 beta readiness verification", () => {
    const ve = createVideoEditingWorkspace();
    ve.boot();
    ve.foundation.projects.create({ id: "p1", name: "Beta" });
    ve.openSession({
      sessionId: "s1",
      workspaceId: "ve-beta",
      projectId: "p1",
      timelineId: "tl1",
    });

    const report = ve.verifyBetaReadiness();
    const failed = report.findings.filter((f) => !f.ok);
    expect(failed, JSON.stringify(failed, null, 2)).toEqual([]);
    expect(report.ok).toBe(true);

    const checklist = ve.betaReadiness.checklist();
    expect(checklist).toContain(
      "Feature flag video-editing.release.0.1 enabled",
    );

    // End-to-end polish path
    ve.a11y.announceOp(ve.shell, "autosave", "probe");
    expect(ve.a11y.listAnnouncements().length).toBeGreaterThan(0);
    expect(ve.uxConsistency.review().ok).toBe(true);
    expect(ve.keyboard.detectConflicts().length).toBe(0);
  });
});
