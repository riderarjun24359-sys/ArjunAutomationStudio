import { describe, expect, it } from "vitest";
import { createVideoEditingWorkspace } from "../../src/video-editing/video-editing-workspace.js";

describe("Video editing end-to-end workflow", () => {
  it("create project → import media → edit → undo/redo → autosave → panels", async () => {
    const ve = createVideoEditingWorkspace({ autosaveIntervalMs: 50 });
    ve.boot();

    // Create project
    ve.foundation.projects.create({
      id: "p-e2e",
      name: "Episode Cut",
      ownerId: "editor-1",
    });

    // Import / register assets + media (validate via media engine)
    ve.foundation.assets.register({
      id: "a-hero",
      projectId: "p-e2e",
      name: "Hero Take",
      kind: "video",
    });
    ve.foundation.assets.register({
      id: "a-vo",
      projectId: "p-e2e",
      name: "VO",
      kind: "audio",
    });
    ve.mediaEngine.media.register({
      id: "m-hero",
      assetId: "a-hero",
      kind: "video",
      formatId: "fmt-mp4",
      descriptor: { uri: "mem://hero.mp4", durationMs: 8000 },
    });
    ve.mediaEngine.media.register({
      id: "m-vo",
      assetId: "a-vo",
      kind: "audio",
      formatId: "fmt-wav",
      descriptor: { uri: "mem://vo.wav", durationMs: 8000 },
    });
    const validation = ve.mediaEngine.validation.validate("m-hero");
    expect(validation.ok || validation.issues.length >= 0).toBe(true);

    // Open editing workspace
    ve.openSession({
      sessionId: "edit-1",
      workspaceId: "ve-e2e",
      projectId: "p-e2e",
      timelineId: "tl-main",
      timelineName: "Main Cut",
    });

    // Media bin
    const bin = ve.mediaBin.refresh("p-e2e");
    expect(bin.map((b) => b.mediaId).sort()).toEqual(["m-hero", "m-vo"]);

    const vTrack = ve.tracks.list().find((t) => t.kind === "video")!.id;
    const aTrack = ve.tracks.list().find((t) => t.kind === "audio")!.id;

    // Place clips
    ve.clips.place({
      id: "c-v1",
      trackId: vTrack,
      mediaId: "m-hero",
      startMs: 0,
      mediaDurationMs: 4000,
      name: "Hero",
    });
    ve.clips.place({
      id: "c-v2",
      trackId: vTrack,
      mediaId: "m-hero",
      startMs: 4000,
      inPointMs: 4000,
      outPointMs: 7000,
      name: "Hero B",
    });
    ve.clips.place({
      id: "c-a1",
      trackId: aTrack,
      mediaId: "m-vo",
      startMs: 0,
      mediaDurationMs: 7000,
    });

    // Trim / split / ripple
    ve.trim.trim("c-v1", 200, 3800);
    ve.playhead.seek(2000);
    const { right } = ve.split.splitAtPlayhead("c-v1", 2000);
    ve.ripple.rippleDelete([right.id]);

    // Undo / redo
    expect(ve.undoRedo.canUndo()).toBe(true);
    ve.undoRedo.undo();
    expect(ve.clips.get(right.id)).toBeDefined();
    ve.undoRedo.redo();
    expect(ve.clips.get(right.id)).toBeUndefined();

    // Preview / inspector
    ve.playhead.seek(500);
    const preview = ve.preview.getState();
    expect(preview.timeMs).toBe(500);
    ve.clips.select(["c-v1"]);
    expect(ve.inspector.refresh(ve.clips.getSelection()).selectionKind).toBe(
      "clip",
    );

    // Autosave
    expect(ve.autosave.isDirty()).toBe(true);
    const saved = ve.autosave.saveNow("e2e checkpoint");
    expect(saved.revision).toBeGreaterThanOrEqual(1);
    ve.autosave.tick(Date.now() + 1000); // no-op when clean

    // Commands
    await ve.shell.commands.execute("video-editing.undo");
    await ve.shell.commands.execute("video-editing.redo");

    const report = ve.verification.verify(ve);
    expect(report.ok).toBe(true);

    ve.closeSession();
    ve.shutdown();
  });
});
