import { describe, expect, it } from "vitest";
import {
  AUDIO_EDITING_COMMAND_IDS,
  AUDIO_EDITING_PANEL_IDS,
} from "../../src/audio-editing/types.js";
import { createAudioWorkspace } from "../../src/audio-editing/audio-editing-workspace.js";

describe("Audio workspace accessibility verification", () => {
  it("honors a11y prefs, announcements, and focus order for audio panels/commands", async () => {
    const ae = createAudioWorkspace();
    ae.boot();
    ae.foundation.projects.create({ id: "p1", name: "A11y Audio" });
    ae.foundation.assets.register({
      id: "a1",
      projectId: "p1",
      name: "VO",
      kind: "audio",
    });
    ae.mediaEngine.media.register({
      id: "m1",
      assetId: "a1",
      kind: "audio",
      descriptor: { uri: "mem://vo.wav", durationMs: 5_000 },
    });
    ae.openSession({
      sessionId: "s-a11y",
      workspaceId: "ae-a11y",
      projectId: "p1",
      timelineId: "atl-a11y",
    });

    const a11y = ae.shell.accessibility;
    expect(a11y.getPreferences().highContrast).toBe(true);
    expect(ae.shell.theme.get("ae-high-contrast")).toBeDefined();
    expect(ae.shell.theme.getActiveId()).toBe("ae-high-contrast");

    const order = a11y.getFocusOrder("ae-a11y");
    expect(order).toEqual([
      AUDIO_EDITING_PANEL_IDS.mediaBin,
      AUDIO_EDITING_PANEL_IDS.timeline,
      AUDIO_EDITING_PANEL_IDS.mixer,
      AUDIO_EDITING_PANEL_IDS.effects,
      AUDIO_EDITING_PANEL_IDS.inspector,
    ]);

    const trackId = ae.tracks.list()[0]!.id;
    ae.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 2_000,
    });
    ae.clips.select(["c1"]);

    const before = a11y.listAnnouncements().length;
    await ae.shell.commands.execute(AUDIO_EDITING_COMMAND_IDS.split);
    await ae.shell.commands.execute(AUDIO_EDITING_COMMAND_IDS.undo);
    const announcements = a11y.listAnnouncements();
    expect(announcements.length).toBeGreaterThan(before);

    expect(ae.a11y.coveredOps()).toContain("mute");
    expect(ae.keyboard.detectConflicts()).toEqual([]);
  });
});
