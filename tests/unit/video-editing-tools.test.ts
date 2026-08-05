import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

function bootWithMedia() {
  const ve = createVideoEditingWorkspace({ autosaveIntervalMs: 1000 });
  ve.boot();
  ve.foundation.projects.create({ id: "p1", name: "Edit Proj" });
  ve.foundation.assets.register({
    id: "a1",
    projectId: "p1",
    name: "Hero",
    kind: "video",
  });
  ve.mediaEngine.media.register({
    id: "m1",
    assetId: "a1",
    kind: "video",
    descriptor: { uri: "mem://hero.mp4", durationMs: 10_000 },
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

describe("Video editing tools (unit)", () => {
  it("manages tracks with lock/mute/solo flags", () => {
    const ve = bootWithMedia();
    const tracks = ve.tracks.list();
    expect(tracks.length).toBeGreaterThanOrEqual(2);
    const v1 = tracks[0]!;
    ve.tracks.setFlags(v1.id, { muted: true, solo: true });
    expect(ve.tracks.get(v1.id)?.flags.muted).toBe(true);
    expect(ve.tracks.get(v1.id)?.flags.solo).toBe(true);
    ve.tracks.setFlags(v1.id, { locked: true });
    expect(() =>
      ve.clips.place({
        id: "c-lock",
        trackId: v1.id,
        mediaId: "m1",
        startMs: 0,
      }),
    ).toThrow(/locked/i);
  });

  it("places, moves, and selects clips", () => {
    const ve = bootWithMedia();
    const trackId = ve.tracks.list()[0]!.id;
    const clip = ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 3000,
      name: "A",
    });
    expect(clip.outPointMs - clip.inPointMs).toBe(3000);
    ve.clips.move("c1", 500);
    expect(ve.clips.get("c1")?.startMs).toBe(500);
    const sel = ve.clips.select(["c1"]);
    expect(sel.clipIds).toEqual(["c1"]);
  });

  it("trims, splits, and ripple-deletes with undo/redo", () => {
    const ve = bootWithMedia();
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      inPointMs: 0,
      outPointMs: 4000,
    });
    ve.clips.place({
      id: "c2",
      trackId,
      mediaId: "m1",
      startMs: 4000,
      inPointMs: 0,
      outPointMs: 2000,
    });

    ve.trim.trim("c1", 500, 3500);
    expect(ve.clips.get("c1")?.inPointMs).toBe(500);

    ve.playhead.seek(2000);
    const split = ve.split.splitAtPlayhead("c1", 2000);
    expect(split.left.id).toBe("c1");
    expect(split.right.startMs).toBe(2000);

    const beforeRipple = ve.clips.list().length;
    ve.clips.select([split.right.id]);
    ve.ripple.rippleDelete([split.right.id]);
    expect(ve.clips.list().length).toBe(beforeRipple - 1);

    expect(ve.undoRedo.canUndo()).toBe(true);
    ve.undoRedo.undo(); // undo ripple
    expect(ve.clips.get(split.right.id)).toBeDefined();
    ve.undoRedo.redo();
    expect(ve.clips.get(split.right.id)).toBeUndefined();
  });

  it("drives playhead and zoom navigation", () => {
    const ve = bootWithMedia();
    ve.playhead.seek(1200);
    expect(ve.playhead.getState().timeMs).toBe(1200);
    ve.playhead.play();
    ve.playhead.tick(100);
    expect(ve.playhead.getState().timeMs).toBe(1300);
    ve.zoom.zoomIn();
    expect(ve.zoom.getView().pixelsPerSecond).toBeGreaterThan(50);
    ve.zoom.scrollTo(2000);
    expect(ve.zoom.getView().viewStartMs).toBe(2000);
  });

  it("updates preview and inspector state", () => {
    const ve = bootWithMedia();
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 2000,
    });
    const preview = ve.preview.refresh(500);
    expect(preview.sourceClipId).toBe("c1");
    expect(preview.stubFrameUri).toMatch(/^stub:\/\//);
    ve.clips.select(["c1"]);
    const insp = ve.inspector.refresh(ve.clips.getSelection());
    expect(insp.selectionKind).toBe("clip");
    expect(insp.properties.mediaId).toBe("m1");
  });

  it("lists media bin items from registries", () => {
    const ve = bootWithMedia();
    const items = ve.mediaBin.list("p1");
    expect(items).toHaveLength(1);
    expect(items[0]?.mediaId).toBe("m1");
  });

  it("autosaves dirty timeline documents", () => {
    const ve = bootWithMedia();
    const trackId = ve.tracks.list()[0]!.id;
    ve.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 1000,
    });
    expect(ve.autosave.isDirty()).toBe(true);
    const record = ve.autosave.saveNow("test");
    expect(record.revision).toBe(1);
    expect(ve.autosave.isDirty()).toBe(false);
    expect(ve.autosave.getSnapshot(1)?.clips).toHaveLength(1);
  });
});
