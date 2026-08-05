import { describe, expect, it } from "vitest";
import { VIDEO_EDITING_COMMAND_IDS } from "../../src/video-editing/types.js";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

/**
 * Professional edit workflow verification (Sprint 19).
 * Path: import → multi-track organize → edit tools → audio → preview → recovery.
 */
describe("Professional video editing workflow", () => {
  it("runs a complete professional edit path", async () => {
    const ve = createVideoEditingWorkspace({
      autosaveIntervalMs: 100,
      backupIntervalMs: 50,
    });
    ve.boot();

    // 1. Project + media
    ve.foundation.projects.create({ id: "p-pro", name: "Pro Cut" });
    ve.foundation.assets.register({
      id: "a-v",
      projectId: "p-pro",
      name: "A-roll",
      kind: "video",
    });
    ve.foundation.assets.register({
      id: "a-a",
      projectId: "p-pro",
      name: "VO",
      kind: "audio",
    });
    ve.mediaEngine.media.register({
      id: "m-v",
      assetId: "a-v",
      kind: "video",
      descriptor: { uri: "mem://aroll.mp4", durationMs: 12_000 },
    });
    ve.mediaEngine.media.register({
      id: "m-a",
      assetId: "a-a",
      kind: "audio",
      descriptor: { uri: "mem://vo.wav", durationMs: 12_000 },
    });

    // 2. Open session + organize tracks
    ve.openSession({
      sessionId: "pro-1",
      workspaceId: "ve-pro",
      projectId: "p-pro",
      timelineId: "tl-pro",
    });
    const vTrack = ve.tracks.list().find((t) => t.kind === "video")!;
    const aTrack = ve.tracks.list().find((t) => t.kind === "audio")!;
    ve.tracks.setColor(vTrack.id, "#3388FF");
    ve.trackFolders.create({
      id: "folder-main",
      name: "Main",
      trackIds: [vTrack.id, aTrack.id],
    });

    // 3. Place + link A/V
    ve.clips.place({
      id: "v1",
      trackId: vTrack.id,
      mediaId: "m-v",
      startMs: 0,
      mediaDurationMs: 4000,
    });
    ve.clips.place({
      id: "v2",
      trackId: vTrack.id,
      mediaId: "m-v",
      startMs: 4000,
      mediaDurationMs: 4000,
    });
    ve.clips.place({
      id: "a1",
      trackId: aTrack.id,
      mediaId: "m-a",
      startMs: 0,
      mediaDurationMs: 8000,
    });
    ve.clipLinking.link(["v1", "a1"]);

    // 4. Professional edits
    ve.snapping.setEnabled(true);
    const snap = ve.snapping.snap(3980);
    expect(snap.timeMs).toBe(4000);
    ve.markers.add({ id: "cut-1", timeMs: 4000, label: "Cut" });
    ve.slip.slip("v1", 100);
    ve.roll.roll("v1", "v2", 50);
    ve.trim.trim("v2", 0, 3500);

    // 5. Audio polish
    ve.waveforms.generate("m-a", 8000);
    ve.audio.setClipFade("a1", 50, 100);
    ve.audio.setTrackVolume(aTrack.id, -3);
    const meters = ve.meters.read();
    expect(meters.length).toBeGreaterThan(0);

    // 6. Preview + proxy
    await ve.proxyWorkflow.ensureProxy("m-v");
    ve.playhead.setRate(1.5);
    ve.preview.setPlaybackRate(1.5);
    ve.playhead.seek(snap.timeMs);
    ve.preview.refresh(ve.playhead.getState().timeMs);
    expect(ve.preview.getState().usingProxy).toBe(true);
    ve.preview.setFullscreen(true);
    ve.playhead.setLoop(true, 0, 2000);

    // 7. Nested sequence
    ve.mediaEngine.timeline.createTimeline({
      id: "tl-broll",
      name: "B-roll nest",
      projectId: "p-pro",
      durationMs: 2000,
    });
    ve.nestedSequences.place({
      id: "nest-1",
      trackId: vTrack.id,
      nestedTimelineId: "tl-broll",
      startMs: 9000,
    });

    // 8. Recovery + autosave
    ve.recovery.checkpoint("crash");
    ve.autosave.saveNow("pro workflow");
    expect(ve.autosave.latest()).toBeDefined();

    // 9. Commands / a11y announcements
    await ve.shell.commands.execute(VIDEO_EDITING_COMMAND_IDS.addMarker);
    await ve.shell.commands.execute(VIDEO_EDITING_COMMAND_IDS.toggleSnap);
    const announcements = ve.shell.accessibility.listAnnouncements();
    expect(announcements.some((a) => /marker|snap|editing session/i.test(a.message))).toBe(
      true,
    );

    // 10. Performance index + minimap
    ve.optimizer.rebuildIndex();
    const mini = ve.minimap.refresh();
    expect(mini.clipSpans.length).toBeGreaterThan(2);
    expect(ve.verification.verify(ve).ok).toBe(true);
  });
});
