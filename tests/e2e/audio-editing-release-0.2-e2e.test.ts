import { describe, expect, it } from "vitest";
import { createAudioWorkspace } from "../../src/audio-editing/audio-editing-workspace.js";

/**
 * End-to-end Release 0.2 audio session:
 * open → record → edit → mix → effects → autosave → export → verify
 */
describe("Audio editing Release 0.2 e2e workflow", () => {
  it("completes a professional audio workspace session", () => {
    const ae = createAudioWorkspace({
      autosaveIntervalMs: 100,
      backupIntervalMs: 200,
    });
    ae.boot();
    ae.foundation.projects.create({ id: "p1", name: "E2E Audio" });
    ae.foundation.assets.register({
      id: "a1",
      projectId: "p1",
      name: "Interview",
      kind: "audio",
    });
    ae.mediaEngine.media.register({
      id: "m1",
      assetId: "a1",
      kind: "audio",
      descriptor: { uri: "mem://interview.wav", durationMs: 30_000 },
    });

    ae.openSession({
      sessionId: "s-e2e-audio",
      workspaceId: "ae-e2e",
      projectId: "p1",
      timelineId: "atl-e2e",
    });

    const trackId = ae.tracks.list()[0]!.id;
    const rec = ae.recording.arm(trackId);
    ae.recording.start(rec.id);
    ae.recording.appendChunk(rec.id, [0.3, 0.4, 0.2], 250);
    ae.recording.stop(rec.id);

    ae.clips.placeMany([
      {
        id: "c1",
        trackId,
        mediaId: "m1",
        startMs: 0,
        mediaDurationMs: 5_000,
      },
      {
        id: "c2",
        trackId: ae.tracks.list()[1]!.id,
        mediaId: "m1",
        startMs: 1_000,
        mediaDurationMs: 4_000,
      },
    ]);

    ae.trim.trimIn("c1", 100);
    ae.split.splitAt("c1", 2_000);
    ae.fades.crossfade("c1", "c2", 150);
    ae.clipGain.setGainDb("c1", -2);
    ae.silence.detectFromStub("m1", 5_000, "speech");

    ae.mixer.setChannelVolume(trackId, -1);
    ae.automation.addBreakpoint(trackId, 0, 0);
    ae.automation.addBreakpoint(trackId, 2_000, -6);
    ae.pan.setPan(trackId, 0.25);
    ae.muteSolo.toggleMute(ae.tracks.list()[1]!.id);
    ae.master.setVolumeDb(0);

    ae.effects.equalizer(trackId, { lowDb: 2, midDb: 0, highDb: -1 });
    ae.effects.compressor(trackId);
    ae.effects.limiter(trackId);
    ae.effects.noiseReduction(trackId);
    ae.effects.normalize(trackId, -1);

    expect(ae.peakMeter.read(trackId, 0.6, 1_000).peakLinear).toBeGreaterThan(
      0,
    );
    expect(ae.loudnessMeter.read([0.1, 0.2, 0.15]).beta).toBe(true);

    ae.autosave.saveNow("e2e");
    ae.recovery.checkpoint("crash", "e2e");
    ae.exportPresets.enqueueExport({
      presetId: "mp3-320",
      projectId: "p1",
      timelineId: "atl-e2e",
    });

    expect(ae.undoRedo.historySize()).toBeGreaterThan(0);
    ae.undoRedo.undo();
    ae.undoRedo.redo();

    const verify = ae.verify();
    expect(verify.ok).toBe(true);
    expect(ae.a11y.listAnnouncements().length).toBeGreaterThan(0);

    ae.closeSession();
  });
});
