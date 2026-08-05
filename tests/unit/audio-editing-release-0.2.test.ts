import { describe, expect, it } from "vitest";
import { createAudioA11y } from "../../src/audio-editing/accessibility/a11y.js";
import { createEffectsGraph } from "../../src/audio-editing/dsp-graph/dsp-graph.js";
import { createFadesService } from "../../src/audio-editing/fades/fades.js";
import { createAudioKeyboard } from "../../src/audio-editing/keyboard/keyboard.js";
import { createLoudnessMeter } from "../../src/audio-editing/meters/meters.js";
import { createSilenceDetectionService } from "../../src/audio-editing/silence-detection/silence-detection.js";
import { createVolumeAutomationService } from "../../src/audio-editing/volume-automation/volume-automation.js";
import {
  AUDIO_EDITING_COMMAND_IDS,
  AUDIO_EDITING_RELEASE_FLAG,
  AUDIO_EDITING_VERSION,
} from "../../src/audio-editing/types.js";
import { createUndoRedoStack } from "../../src/audio-editing/undo-redo/undo-redo.js";
import { createStudioKernel } from "../../src/kernel/studio-kernel.js";

describe("Release 0.2 audio unit modules", () => {
  it("exports version 0.2.0 and release flag", () => {
    expect(AUDIO_EDITING_VERSION).toBe("0.2.0");
    expect(AUDIO_EDITING_RELEASE_FLAG).toBe("audio-editing.release.0.2");
  });

  it("documents shortcuts without default conflicts", () => {
    const kb = createAudioKeyboard();
    expect(kb.detectConflicts()).toEqual([]);
    expect(kb.defaultsDocumentation().length).toBeGreaterThan(5);
    const bad = kb.validateCustom({
      id: "x",
      chord: "",
      commandId: "not-a-command",
    });
    expect(bad.ok).toBe(false);
    const good = kb.validateCustom({
      id: "custom-1",
      chord: "Ctrl+Shift+9",
      commandId: AUDIO_EDITING_COMMAND_IDS.split,
    });
    expect(good.ok).toBe(true);
  });

  it("detects silence regions from stub peaks", () => {
    const kernel = createStudioKernel();
    kernel.boot();
    const silence = createSilenceDetectionService({
      events: kernel.events,
      sessionId: () => "s1",
    });
    const regions = silence.detectFromStub("m1", 3_000, "sparse");
    expect(regions.length).toBeGreaterThan(0);
    expect(regions[0]!.endMs).toBeGreaterThan(regions[0]!.startMs);
  });

  it("applies fades, crossfade, and volume automation", () => {
    const kernel = createStudioKernel();
    kernel.boot();
    const undo = createUndoRedoStack({
      events: kernel.events,
      sessionId: () => "s1",
    });
    const fades = createFadesService({
      events: kernel.events,
      sessionId: () => "s1",
      undoRedo: undo,
      markDirty: () => undefined,
    });
    expect(fades.fadeIn("c1", 100).fadeInMs).toBe(100);
    expect(fades.fadeOut("c1", 150).fadeOutMs).toBe(150);
    const xf = fades.crossfade("c1", "c2", 200);
    expect(xf.left.fadeOutMs).toBe(200);
    expect(xf.right.fadeInMs).toBe(200);

    const auto = createVolumeAutomationService({
      events: kernel.events,
      sessionId: () => "s1",
      undoRedo: undo,
      markDirty: () => undefined,
    });
    auto.addBreakpoint("t1", 0, 0);
    auto.addBreakpoint("t1", 1000, -6);
    expect(auto.evaluateDb("t1", 500)).toBeCloseTo(-3, 5);
    expect(undo.canUndo()).toBe(true);
  });

  it("processes effect stubs deterministically and estimates loudness (beta)", () => {
    const kernel = createStudioKernel();
    kernel.boot();
    const undo = createUndoRedoStack({
      events: kernel.events,
      sessionId: () => "s1",
    });
    const fx = createEffectsGraph({
      events: kernel.events,
      sessionId: () => "s1",
      undoRedo: undo,
      markDirty: () => undefined,
    });
    fx.equalizer("t1", { lowDb: 3, midDb: 0, highDb: -3 });
    fx.compressor("t1");
    fx.limiter("t1");
    fx.noiseReduction("t1");
    const result = fx.process("t1", 0.9, 0);
    expect(result.peakLinearOut).toBeLessThanOrEqual(0.9);
    expect(result.metadata).toBeDefined();

    const loud = createLoudnessMeter({
      events: kernel.events,
      sessionId: () => "s1",
    });
    const reading = loud.read([0.1, 0.2, 0.15, 0.05]);
    expect(reading.beta).toBe(true);
    expect(reading.integratedLufsEstimate).toBeLessThan(0);

    const a11y = createAudioA11y();
    expect(a11y.coveredOps()).toContain("split");
  });
});
