import { describe, expect, it } from "vitest";
import {
  createBatchRenderingService,
  createColorWorkflow,
  createKeyframeEditor,
  createMulticamService,
  createScopeEngine,
  createStabilizationService,
  createSubtitleWorkflow,
  createMotionTrackingService,
} from "../../../src/video-editing/pro/index.js";
import {
  createAdvancedMixer,
  createAutomationCurvesService,
  createAudioRestorationService,
  createProfessionalMastering,
} from "../../../src/audio-editing/pro/index.js";
import {
  createAdvancedVectorEditing,
  createDesignTokenService,
  createResponsiveLayouts,
} from "../../../src/design-editing/pro/index.js";

describe("Program B — professional editing slices", () => {
  it("runs video color, keys, scopes, multicam, track, stabilize, subtitle, render", () => {
    const color = createColorWorkflow();
    const a = color.addNode({ name: "A" });
    const b = color.addNode({ name: "B" });
    color.matchShot(a.id, b.id);

    const keys = createKeyframeEditor();
    const track = keys.ensureTrack("c1", "opacity");
    keys.addKey(track.id, { frame: 0, value: 0 });
    keys.addKey(track.id, { frame: 10, value: 1 });
    expect(keys.sample(track.id, 5)).toBeCloseTo(0.5);

    const scopes = createScopeEngine();
    scopes.capture("histogram", 1, [0.1, 0.5, 0.9]);
    expect(scopes.latest("histogram")?.peak).toBe(0.9);

    const mc = createMulticamService();
    const g = mc.createGroup({
      name: "Interview",
      angles: [
        { name: "A", mediaId: "m1", syncOffsetFrames: 0 },
        { name: "B", mediaId: "m2", syncOffsetFrames: 2 },
      ],
    });
    mc.switchAngle(g.id, g.angles[1]!.id, 48);
    expect(mc.listCuts(g.id)).toHaveLength(1);

    const mt = createMotionTrackingService();
    const tr = mt.createTrack({ name: "face", clipId: "c1" });
    mt.addPoint(tr.id, { frame: 0, x: 0, y: 0, confidence: 1 });
    mt.addPoint(tr.id, { frame: 10, x: 10, y: 0, confidence: 1 });
    expect(mt.sample(tr.id, 5)?.x).toBeCloseTo(5);

    const stab = createStabilizationService();
    const job = stab.enqueue({ clipId: "c1", strength: 0.5 });
    expect(stab.run(job.id).status).toBe("done");

    const subs = createSubtitleWorkflow();
    subs.addCue({ startFrame: 0, endFrame: 24, text: "Hello" });
    expect(subs.exportText("srt", 24)).toContain("Hello");

    const render = createBatchRenderingService();
    const rj = render.enqueue({ sequenceId: "s1", presetId: "p1" });
    expect(render.tick(rj.id, 1).status).toBe("done");
  });

  it("runs audio mixer, curves, restoration, mastering", () => {
    const mixer = createAdvancedMixer();
    const bus = mixer.ensureBus({ name: "FX" });
    const ch = mixer.addChannel({ name: "VO" });
    mixer.addInsert(ch.id, "eq");
    mixer.addSend(ch.id, bus.id);

    const curves = createAutomationCurvesService();
    const curve = curves.ensureCurve({ trackId: "t1", param: "volume" });
    curves.addPoint(curve.id, 0, 0);
    curves.addPoint(curve.id, 2, 1);
    expect(curves.sample(curve.id, 1)).toBeCloseTo(0.5);

    const restore = createAudioRestorationService();
    const job = restore.enqueue({ clipId: "c1", kind: "denoise" });
    expect(restore.run(job.id).status).toBe("done");

    const master = createProfessionalMastering();
    const chain = master.createChain({ name: "Stream" });
    const pass = master.runPass(chain.id, -20);
    expect(pass.outputLufs).toBeCloseTo(-14, 0);
  });

  it("runs design vector, tokens, responsive", () => {
    const vector = createAdvancedVectorEditing();
    expect(vector.boolean("union", ["a", "b"]).pointCount).toBeGreaterThan(0);

    const tokens = createDesignTokenService();
    const set = tokens.createSet({ name: "Brand" });
    tokens.addToken(set.id, { name: "ember", type: "color", value: "#E86A2B" });
    expect(tokens.resolve(set.id, "ember")?.value).toBe("#E86A2B");

    const layout = createResponsiveLayouts();
    layout.addBreakpoint({ name: "Mobile", minWidth: 0 });
    const desk = layout.addBreakpoint({ name: "Desktop", minWidth: 1024 });
    layout.addConstraint({
      nodeId: "n1",
      breakpointId: desk.id,
      widthPct: 50,
    });
    expect(layout.resolve(1280)?.name).toBe("Desktop");
  });
});
