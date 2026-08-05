import { describe, expect, it } from "vitest";
import { createAudioWorkspace } from "../../src/audio-editing/audio-editing-workspace.js";

describe("Audio workspace performance benchmarks", () => {
  it("places 2k clips and evaluates automation/meters under budget", () => {
    const ae = createAudioWorkspace();
    ae.boot();
    ae.foundation.projects.create({ id: "p1", name: "Perf Audio" });
    ae.foundation.assets.register({
      id: "a1",
      projectId: "p1",
      name: "Bed",
      kind: "audio",
    });
    ae.mediaEngine.media.register({
      id: "m1",
      assetId: "a1",
      kind: "audio",
      descriptor: { uri: "mem://bed.wav", durationMs: 60_000 },
    });
    ae.openSession({
      sessionId: "s-perf",
      workspaceId: "ae-perf",
      projectId: "p1",
      timelineId: "atl-perf",
      createDefaultTracks: true,
    });

    const trackId = ae.tracks.list()[0]!.id;
    const count = 2_000;
    const t0 = performance.now();
    ae.clips.placeMany(
      Array.from({ length: count }, (_, i) => ({
        id: `c${i}`,
        trackId,
        mediaId: "m1",
        startMs: i * 50,
        mediaDurationMs: 40,
      })),
    );
    const placeMs = performance.now() - t0;
    expect(ae.clips.list().length).toBe(count);
    expect(placeMs).toBeLessThan(5_000);

    ae.automation.addBreakpoint(trackId, 0, 0);
    ae.automation.addBreakpoint(trackId, 100_000, -12);
    const t1 = performance.now();
    for (let i = 0; i < 1_000; i++) {
      ae.automation.evaluateDb(trackId, i * 100);
      ae.peakMeter.read(trackId, 0.4, i * 100);
    }
    const meterMs = performance.now() - t1;
    expect(meterMs).toBeLessThan(2_000);

    const t2 = performance.now();
    ae.autosave.saveNow("perf");
    const saveMs = performance.now() - t2;
    expect(saveMs).toBeLessThan(2_000);
  });
});
