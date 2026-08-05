import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

function bootWithMedia() {
  const ve = createVideoEditingWorkspace({
    autosaveIntervalMs: 1000,
    backupIntervalMs: 50,
  });
  ve.boot();
  ve.foundation.projects.create({ id: "p1", name: "Edit Proj" });
  ve.foundation.assets.register({
    id: "a1",
    projectId: "p1",
    name: "Hero",
    kind: "video",
  });
  ve.foundation.assets.register({
    id: "a2",
    projectId: "p1",
    name: "VO",
    kind: "audio",
  });
  ve.mediaEngine.media.register({
    id: "m1",
    assetId: "a1",
    kind: "video",
    descriptor: { uri: "mem://hero.mp4", durationMs: 10_000 },
  });
  ve.mediaEngine.media.register({
    id: "m2",
    assetId: "a2",
    kind: "audio",
    descriptor: { uri: "mem://vo.wav", durationMs: 10_000 },
  });
  ve.openSession({
    sessionId: "s1",
    workspaceId: "ve-1",
    projectId: "p1",
    timelineId: "tl1",
    timelineName: "Main",
  });
  return ve;
}

describe("Video editing V2 tools (unit)", () => {
  it("supports track hide, colors, and folders", () => {
    const ve = bootWithMedia();
    const v1 = ve.tracks.list()[0]!;
    ve.tracks.setColor(v1.id, "#FF00AA");
    expect(ve.tracks.get(v1.id)?.color).toBe("#FF00AA");
    ve.tracks.setHidden(v1.id, true);
    expect(ve.tracks.isHidden(v1.id)).toBe(true);
    expect(ve.tracks.listVisible().every((t) => t.id !== v1.id)).toBe(true);
    const folder = ve.trackFolders.create({
      id: "f1",
      name: "A-roll",
      trackIds: [v1.id],
    });
    expect(folder.trackIds).toContain(v1.id);
    expect(ve.trackFolders.folderOf(v1.id)?.id).toBe("f1");
  });

  it("snaps to clip edges and markers; exposes ruler ticks", () => {
    const ve = bootWithMedia();
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 1000,
      mediaDurationMs: 2000,
    });
    ve.markers.add({ id: "mk1", timeMs: 500, label: "Beat" });
    const snapped = ve.snapping.snap(1020);
    expect(snapped.snapped).toBe(true);
    expect(snapped.timeMs).toBe(1000);
    const ticks = ve.ruler.ticks(0, 5000, 50);
    expect(ticks.length).toBeGreaterThan(0);
    expect(ticks.some((t) => t.major)).toBe(true);
  });

  it("performs slip, slide, and roll edits with undo", () => {
    const ve = bootWithMedia();
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      inPointMs: 0,
      outPointMs: 2000,
    });
    ve.clips.place({
      id: "c2",
      trackId,
      mediaId: "m1",
      startMs: 2000,
      inPointMs: 0,
      outPointMs: 2000,
    });

    ve.slip.slip("c1", 200);
    expect(ve.clips.get("c1")?.inPointMs).toBe(200);
    expect(ve.clips.get("c1")?.startMs).toBe(0);

    ve.slide.slide("c1", 100);
    expect(ve.clips.get("c1")?.startMs).toBe(100);

    // Re-place adjacent for roll
    ve.clips.move("c1", 0);
    ve.clips.move("c2", 2000);
    const rolled = ve.roll.roll("c1", "c2", 100);
    expect(rolled.editPointMs).toBe(2100);
    expect(ve.undoRedo.canUndo()).toBe(true);
    ve.undoRedo.undo();
  });

  it("links clips and places nested sequences", () => {
    const ve = bootWithMedia();
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 1000,
    });
    ve.clips.place({
      id: "c2",
      trackId,
      mediaId: "m1",
      startMs: 1000,
      mediaDurationMs: 1000,
    });
    const group = ve.clipLinking.link(["c1", "c2"]);
    expect(group.clipIds).toHaveLength(2);
    expect(ve.clipLinking.linkedWith("c1")).toContain("c2");

    ve.mediaEngine.timeline.createTimeline({
      id: "tl-nested",
      name: "Nested",
      projectId: "p1",
      durationMs: 3000,
    });
    const nested = ve.nestedSequences.place({
      id: "n1",
      trackId,
      nestedTimelineId: "tl-nested",
      startMs: 3000,
    });
    expect(nested.nestedTimelineId).toBe("tl-nested");
    expect(ve.nestedSequences.isNested("n1")).toBe(true);
  });

  it("drives preview fullscreen, loop, frame step, and variable rate", () => {
    const ve = bootWithMedia();
    ve.preview.setFullscreen(true);
    expect(ve.preview.getState().fullscreen).toBe(true);
    ve.playhead.setLoop(true, 0, 2000);
    ve.preview.setLoopEnabled(true);
    ve.playhead.setRate(2);
    ve.preview.setPlaybackRate(2);
    ve.playhead.play();
    ve.playhead.seek(1900);
    ve.playhead.tick(200);
    expect(ve.playhead.getState().timeMs).toBe(0); // looped
    ve.playhead.stepFrames(1, 24);
    expect(ve.playhead.getState().playing).toBe(false);
  });

  it("generates waveforms, meters, fades, mute/solo", () => {
    const ve = bootWithMedia();
    const peaks = ve.waveforms.generate("m2", 2000);
    expect(peaks.peaks.length).toBeGreaterThan(0);
    const a1 = ve.tracks.list().find((t) => t.kind === "audio")!;
    ve.clips.place({
      id: "audio-c1",
      trackId: a1.id,
      mediaId: "m2",
      startMs: 0,
      mediaDurationMs: 2000,
    });
    ve.audio.setTrackVolume(a1.id, -6);
    ve.audio.setClipFade("audio-c1", 100, 200);
    expect(ve.audio.getClipEnvelope("audio-c1").fadeInMs).toBe(100);
    ve.audio.muteTrack(a1.id, true);
    const meter = ve.meters.readTrack(a1.id);
    expect(meter.silenced).toBe(true);
    ve.audio.muteTrack(a1.id, false);
    ve.audio.soloTrack(a1.id, true);
    expect(ve.tracks.get(a1.id)?.flags.solo).toBe(true);
  });

  it("checkpoints recovery and restores session", () => {
    const ve = bootWithMedia();
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 1000,
    });
    const crash = ve.recovery.checkpoint("crash", "test");
    ve.clips.place({
      id: "c2",
      trackId,
      mediaId: "m1",
      startMs: 1000,
      mediaDurationMs: 1000,
    });
    expect(ve.clips.get("c2")).toBeDefined();
    ve.recovery.restore(crash.id);
    expect(ve.clips.get("c2")).toBeUndefined();
    expect(ve.clips.get("c1")).toBeDefined();
    const serialized = ve.recovery.serialize();
    expect(serialized.length).toBeGreaterThan(10);
  });

  it("optimizes timeline visibility and proxy workflow", async () => {
    const ve = bootWithMedia();
    const trackId = ve.tracks.list()[0]!.id;
    for (let i = 0; i < 5; i += 1) {
      ve.clips.place({
        id: `c${i}`,
        trackId,
        mediaId: "m1",
        startMs: i * 1000,
        mediaDurationMs: 800,
      });
    }
    ve.optimizer.rebuildIndex();
    const visible = ve.optimizer.visibleClips({
      viewStartMs: 1500,
      viewEndMs: 2500,
    });
    expect(visible.length).toBeGreaterThan(0);
    expect(ve.optimizer.memoryStrategy().preferProxyPreview).toBe(true);
    const proxyId = await ve.proxyWorkflow.ensureProxy("m1");
    expect(proxyId).toBeDefined();
    ve.backgroundCache.enqueueWaveform("m2", 1000);
    ve.backgroundCache.tick();
    expect(ve.waveforms.get("m2")).toBeDefined();
    expect(ve.memory.limits().maxWaveformEntries).toBe(64);
  });

  it("exposes minimap state", () => {
    const ve = bootWithMedia();
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 1500,
    });
    const map = ve.minimap.refresh();
    expect(map.clipSpans.length).toBe(1);
    expect(map.playheadMs).toBe(0);
  });
});
