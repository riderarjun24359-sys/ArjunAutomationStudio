import { describe, expect, it } from "vitest";
import { createAudioWorkspace } from "../../src/audio-editing/audio-editing-workspace.js";
import { AUDIO_EDITING_RELEASE_FLAG } from "../../src/audio-editing/types.js";

function bootSession() {
  const ae = createAudioWorkspace({
    autosaveIntervalMs: 200,
    backupIntervalMs: 500,
  });
  ae.boot();
  ae.foundation.projects.create({ id: "p1", name: "Audio R02" });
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
    descriptor: { uri: "mem://vo.wav", durationMs: 10_000 },
  });
  ae.openSession({
    sessionId: "s1",
    workspaceId: "ae-r02",
    projectId: "p1",
    timelineId: "atl1",
  });
  return ae;
}

describe("Audio editing Release 0.2 integration", () => {
  it("enables release flag and wires professional services", () => {
    const ae = bootSession();
    expect(ae.version).toBe("0.2.0");
    expect(ae.kernel.featureFlags.isEnabled(AUDIO_EDITING_RELEASE_FLAG)).toBe(
      true,
    );
    expect(ae.kernel.health.listComponents()).toContain("audio-editing");
    expect(ae.tracks.list().length).toBeGreaterThanOrEqual(2);
    expect(ae.exportPresets.list().length).toBeGreaterThanOrEqual(3);
  });

  it("edits clips: place, trim, split, gain, fades", () => {
    const ae = bootSession();
    const trackId = ae.tracks.list()[0]!.id;
    const clip = ae.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 4_000,
    });
    ae.trim.trim(clip.id, 100, 3_500);
    const parts = ae.split.splitAt(clip.id, 1_000);
    expect(parts.left.id).toBe("c1");
    expect(parts.right.id).toContain("_r");
    ae.fades.fadeIn(parts.left.id, 50);
    ae.clipGain.setGainDb(parts.left.id, -6);
    expect(ae.clipGain.getGainDb(parts.left.id)).toBe(-6);
    expect(ae.undoRedo.canUndo()).toBe(true);
  });

  it("mixes with mute/solo/pan/master and meters", () => {
    const ae = bootSession();
    const t1 = ae.tracks.list()[0]!.id;
    const t2 = ae.tracks.list()[1]!.id;
    ae.mixer.setChannelVolume(t1, -3);
    ae.mixer.setChannelPan(t1, -0.5);
    ae.muteSolo.setSolo(t1, true);
    expect(ae.muteSolo.isEffectivelyMuted(t2)).toBe(true);
    ae.master.setVolumeDb(-1);
    const peak = ae.peakMeter.read(t1, 0.5, 0);
    expect(peak.peakDb).toBeLessThan(0);
    const loud = ae.loudnessMeter.read([0.2, 0.25, 0.1]);
    expect(loud.beta).toBe(true);
  });

  it("records stub chunks, autosaves, recovers, and exports presets", () => {
    const ae = bootSession();
    const trackId = ae.tracks.list()[0]!.id;
    const rec = ae.recording.arm(trackId);
    ae.recording.start(rec.id);
    ae.recording.appendChunk(rec.id, [0.1, 0.2, 0.05], 100);
    const stopped = ae.recording.stop(rec.id);
    expect(stopped.chunks.length).toBe(1);

    ae.clips.place({
      id: "c1",
      trackId,
      mediaId: "m1",
      startMs: 0,
      mediaDurationMs: 500,
    });
    expect(ae.autosave.isDirty()).toBe(true);
    const saved = ae.autosave.saveNow("integration");
    expect(saved.revision).toBeGreaterThan(0);
    expect(ae.autosave.latestSafePayload()).toBeTypeOf("string");

    const cp = ae.recovery.checkpoint("backup", "test");
    const restored = ae.recovery.restore(cp.id);
    expect(restored.snapshot.id).toBe(cp.id);

    const { job, preset } = ae.exportPresets.enqueueExport({
      presetId: "wav-48k-24",
      projectId: "p1",
      timelineId: "atl1",
      jobId: "exp-wav-1",
    });
    expect(preset.format).toBe("wav");
    expect(job.status).toBe("queued");

    const versions = ae.versions.listSessionVersions("p1", "atl1");
    expect(versions.length).toBeGreaterThan(0);

    const report = ae.verify();
    expect(report.ok).toBe(true);
  });
});
