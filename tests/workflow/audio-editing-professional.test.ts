import { describe, expect, it } from "vitest";
import { createAudioWorkspace } from "../../src/audio-editing/audio-editing-workspace.js";

describe("Audio editing professional workflow verification", () => {
  it("runs record → edit → mix → effects → version → export pipeline", () => {
    const ae = createAudioWorkspace();
    ae.boot();
    ae.foundation.projects.create({ id: "p1", name: "Workflow Audio" });
    ae.foundation.assets.register({
      id: "a1",
      projectId: "p1",
      name: "Source",
      kind: "audio",
    });
    ae.mediaEngine.media.register({
      id: "m1",
      assetId: "a1",
      kind: "audio",
      descriptor: { uri: "mem://src.wav", durationMs: 12_000 },
    });

    ae.openSession({
      sessionId: "s-wf",
      workspaceId: "ae-wf",
      projectId: "p1",
      timelineId: "atl-wf",
    });

    const steps: string[] = [];
    const trackId = ae.tracks.list()[0]!.id;

    const rec = ae.recording.arm(trackId);
    ae.recording.start(rec.id);
    ae.recording.appendChunk(rec.id, [0.2, 0.1], 100);
    ae.recording.stop(rec.id);
    steps.push("record");

    ae.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 6_000,
    });
    ae.trim.trimOut("c1", 5_000);
    ae.split.splitAt("c1", 2_500);
    ae.fades.fadeIn("c1", 80);
    ae.fades.fadeOut("c1", 80);
    steps.push("edit");

    ae.mixer.setChannelVolume(trackId, -2);
    ae.automation.addBreakpoint(trackId, 0, 0);
    ae.automation.addBreakpoint(trackId, 3_000, -4);
    ae.pan.setPan(trackId, -0.2);
    ae.muteSolo.setMute(trackId, false);
    ae.master.setVolumeDb(0);
    steps.push("mix");

    ae.effects.equalizer(trackId);
    ae.effects.compressor(trackId);
    ae.effects.limiter(trackId);
    ae.effects.noiseReduction(trackId);
    ae.effects.normalize(trackId, -1);
    steps.push("effects");

    ae.versions.recordSessionVersion({
      projectId: "p1",
      timelineId: "atl-wf",
      label: "mix-ready",
    });
    ae.autosave.saveNow("workflow");
    ae.recovery.checkpoint("backup", "workflow");
    steps.push("persist");

    const { job } = ae.exportPresets.enqueueExport({
      presetId: "aac-256",
      projectId: "p1",
      timelineId: "atl-wf",
    });
    expect(job.status).toBe("queued");
    steps.push("export");

    expect(steps).toEqual([
      "record",
      "edit",
      "mix",
      "effects",
      "persist",
      "export",
    ]);
    expect(ae.verify().ok).toBe(true);
  });
});
