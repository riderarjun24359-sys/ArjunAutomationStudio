import { describe, expect, it } from "vitest";
import { createA11yPolish } from "../../src/video-editing/accessibility/a11y-polish.js";
import { createBetaFeedbackStore } from "../../src/video-editing/beta/feedback.js";
import { createBetaReadiness } from "../../src/video-editing/beta/beta-readiness.js";
import { createCrashReporter } from "../../src/video-editing/diagnostics/crash-reporter.js";
import { createVideoWorkspaceLogger } from "../../src/video-editing/diagnostics/logger.js";
import { createKeyboardEditing } from "../../src/video-editing/keyboard-editing/keyboard-editing.js";
import { createMemoryOptimizer } from "../../src/video-editing/performance/memory.js";
import { createCrossPlatformHelpers } from "../../src/video-editing/platform/cross-platform.js";
import {
  createSessionRestoreValidator,
  SESSION_RESTORE_SCHEMA_VERSION,
} from "../../src/video-editing/recovery/session-restore.js";
import {
  VIDEO_EDITING_COMMAND_IDS,
  VIDEO_EDITING_VERSION,
} from "../../src/video-editing/types.js";
import { createUxConsistencyReview } from "../../src/video-editing/ux/consistency-review.js";
import { createStudioKernel } from "../../src/kernel/studio-kernel.js";

describe("Release 0.1 unit modules", () => {
  it("exports beta version 0.1.0", () => {
    expect(VIDEO_EDITING_VERSION).toBe("0.1.0");
  });

  it("detects no default shortcut conflicts and documents defaults", () => {
    const kb = createKeyboardEditing();
    expect(kb.detectConflicts()).toEqual([]);
    expect(kb.defaultsDocumentation().length).toBeGreaterThan(10);
    const bad = kb.validateCustom({
      id: "x",
      chord: "",
      commandId: "not-a-command",
    });
    expect(bad.ok).toBe(false);
    const good = kb.validateCustom({
      id: "custom-1",
      chord: "Ctrl+Shift+9",
      commandId: VIDEO_EDITING_COMMAND_IDS.split,
    });
    expect(good.ok).toBe(true);
    expect(good.normalizedChord).toBe("ctrl+shift+9");
  });

  it("validates and repairs session restore envelopes", () => {
    const v = createSessionRestoreValidator();
    expect(v.schemaVersion()).toBe(SESSION_RESTORE_SCHEMA_VERSION);
    const envelope = v.wrap({
      snapshot: {
        id: "recovery-session-1",
        kind: "session",
        sessionId: "s1",
        projectId: "p1",
        timelineId: "tl1",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
      timeline: {
        timeline: {
          id: "tl1",
          projectId: "p1",
          name: "T",
          frameRate: 30,
          durationMs: 1000,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        tracks: [],
        clips: [],
        markers: [],
      },
    });
    const serialized = v.serialize(envelope);
    const ok = v.validate(serialized);
    expect(ok.ok).toBe(true);

    const legacy = JSON.stringify({
      snapshot: {
        id: "recovery-session-2",
        kind: "backup",
        sessionId: "s1",
        projectId: "p1",
        timelineId: "tl1",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      timeline: {
        timeline: {
          id: "tl1",
          projectId: "p1",
          name: "T",
          frameRate: 30,
          durationMs: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        tracks: [],
        clips: [],
        markers: [],
      },
    });
    const repaired = v.validate(legacy);
    expect(repaired.ok).toBe(true);
    if (repaired.ok) {
      expect(repaired.repaired).toBe(true);
    }

    const bad = v.validate("{not-json");
    expect(bad.ok).toBe(false);
  });

  it("normalizes paths/time/shortcuts across win32 and posix", () => {
    const p = createCrossPlatformHelpers();
    expect(p.platformFamily("win32")).toBe("win32");
    expect(p.platformFamily("linux")).toBe("posix");
    expect(p.normalizePath("C:/Users/x\\y", "win32")).toBe("C:\\Users\\x\\y");
    expect(p.normalizePath("C:\\Users\\x\\y", "linux")).toBe("/Users/x/y");
    expect(p.normalizeShortcut("Ctrl+Shift+Z")).toBe("ctrl+shift+z");
    expect(p.expandShortcutForPlatform("CmdOrCtrl+S", "win32")).toBe("ctrl+s");
    expect(p.expandShortcutForPlatform("CmdOrCtrl+S", "darwin")).toBe("meta+s");
    const ms = p.normalizeTimeMs("2026-08-05T00:00:00.000Z");
    expect(p.formatTimeUtc(ms)).toBe("2026-08-05T00:00:00.000Z");
  });

  it("runs UX consistency review", () => {
    const ux = createUxConsistencyReview();
    const report = ux.review();
    expect(report.ok).toBe(true);
    expect(ux.expectedEvents().some((e) => e.includes("feedback"))).toBe(true);
  });

  it("collects beta feedback and crash reports", () => {
    const kernel = createStudioKernel();
    kernel.boot();
    const logger = createVideoWorkspaceLogger({ events: kernel.events });
    const crashes = createCrashReporter({ events: kernel.events, logger });
    let hooked = false;
    const off = crashes.installHook(() => {
      hooked = true;
    });
    crashes.capture(new Error("boom"), { area: "test" });
    expect(hooked).toBe(true);
    off();
    expect(crashes.latest()?.message).toBe("boom");

    const feedback = createBetaFeedbackStore({
      events: kernel.events,
      editorVersion: VIDEO_EDITING_VERSION,
    });
    feedback.submit({
      category: "performance",
      severity: "high",
      message: "scrub lag",
    });
    expect(feedback.summarize().total).toBe(1);
    expect(feedback.summarize().byCategory.performance).toBe(1);
  });

  it("assesses memory pressure and a11y coverage", () => {
    const mem = createMemoryOptimizer();
    const pressure = mem.assessPressure({
      undoDepth: 60,
      recoveryCount: 25,
      waveformCount: 80,
      mediaCacheCount: 300,
      clipCount: 12_000,
    });
    expect(pressure.level).not.toBe("ok");
    expect(mem.evictionTargets().keepMediaCache).toBeGreaterThan(0);

    const a11y = createA11yPolish();
    expect(a11y.coveredOps()).toContain("autosave");
    expect(createBetaReadiness().checklist().length).toBeGreaterThanOrEqual(8);
  });
});
