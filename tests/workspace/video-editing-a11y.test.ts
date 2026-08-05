import { describe, expect, it } from "vitest";
import {
  VIDEO_EDITING_COMMAND_IDS,
  VIDEO_EDITING_PANEL_IDS,
} from "../../src/video-editing/types.js";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

describe("Video editing accessibility verification", () => {
  it("honors a11y prefs, announcements, and focus order for editing panels/commands", async () => {
    const ve = createVideoEditingWorkspace();
    ve.boot();
    ve.foundation.projects.create({ id: "p1", name: "P" });
    ve.foundation.assets.register({
      id: "a1",
      projectId: "p1",
      name: "V",
      kind: "video",
    });
    ve.mediaEngine.media.register({
      id: "m1",
      assetId: "a1",
      kind: "video",
      descriptor: { uri: "mem://v.mp4", durationMs: 3000 },
    });
    ve.openSession({
      sessionId: "s1",
      workspaceId: "ve-a11y",
      projectId: "p1",
      timelineId: "tl1",
    });

    const a11y = ve.shell.accessibility;
    a11y.setPreference("keyboardNavigation", true);
    a11y.setPreference("screenReaderHints", true);
    a11y.setPreference("reduceMotion", true);
    expect(a11y.getPreferences().keyboardNavigation).toBe(true);
    expect(a11y.getPreferences().reduceMotion).toBe(true);
    // Sprint 19 — session wires high-contrast preference + theme
    expect(a11y.getPreferences().highContrast).toBe(true);
    expect(ve.shell.theme.get("ve-high-contrast")).toBeDefined();

    const order = a11y.getFocusOrder("ve-a11y");
    expect(order).toEqual([
      VIDEO_EDITING_PANEL_IDS.mediaBin,
      VIDEO_EDITING_PANEL_IDS.preview,
      VIDEO_EDITING_PANEL_IDS.timeline,
      VIDEO_EDITING_PANEL_IDS.inspector,
    ]);
    expect(a11y.nextFocus("ve-a11y", VIDEO_EDITING_PANEL_IDS.mediaBin)).toBe(
      VIDEO_EDITING_PANEL_IDS.preview,
    );

    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 2000,
    });
    ve.clips.select(["c1"]);
    ve.playhead.seek(1000);

    const before = a11y.listAnnouncements().length;
    await ve.shell.commands.execute(VIDEO_EDITING_COMMAND_IDS.split);
    await ve.shell.commands.execute(VIDEO_EDITING_COMMAND_IDS.undo);
    const announcements = a11y.listAnnouncements();
    expect(announcements.length).toBeGreaterThan(before);
    expect(
      announcements.some((a) => /split|undo|editing session/i.test(a.message)),
    ).toBe(true);

    const announced: string[] = [];
    ve.kernel.events.subscribe("a11y.announced", (p) => {
      announced.push(p.message);
    });
    await ve.shell.commands.execute(VIDEO_EDITING_COMMAND_IDS.autosaveNow);
    expect(announced.some((m) => /autosaved/i.test(m))).toBe(true);

    // Sprint 19 — keyboard-first V2 commands announce
    await ve.shell.commands.execute(VIDEO_EDITING_COMMAND_IDS.addMarker);
    await ve.shell.commands.execute(VIDEO_EDITING_COMMAND_IDS.toggleFullscreen);
    expect(
      a11y
        .listAnnouncements()
        .some((a) => /marker|fullscreen|windowed/i.test(a.message)),
    ).toBe(true);
    expect(ve.shell.shortcuts.get("ve.frame-fwd")?.commandId).toBe(
      VIDEO_EDITING_COMMAND_IDS.stepFrameForward,
    );

    // Release 0.1 — a11y polish coverage + high contrast theme active
    expect(ve.a11y.coveredOps()).toContain("feedback");
    expect(ve.shell.theme.getActiveId()).toBe("ve-high-contrast");
    ve.a11y.focusPanel(ve.shell, "ve-a11y", VIDEO_EDITING_PANEL_IDS.timeline);
    expect(
      ve.a11y.listAnnouncements().some((a) => /Focused/i.test(a.message)),
    ).toBe(true);
  });
});
