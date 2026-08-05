import type { StudioKernel } from "../../kernel/studio-kernel.js";
import type { StudioShell } from "../../workspace/studio-shell.js";
import type { KeyboardEditing } from "../keyboard-editing/keyboard-editing.js";
import type { MemoryOptimizer } from "../performance/memory.js";
import type { TimelineOptimizer } from "../performance/timeline-optimizer.js";
import type { UxConsistencyReview } from "../ux/consistency-review.js";
import type { A11yPolish } from "../accessibility/a11y-polish.js";
import type { CrashReporter } from "../diagnostics/crash-reporter.js";
import type { BetaFeedbackStore } from "./feedback.js";
import {
  VIDEO_EDITING_VERSION,
  type VerificationFinding,
  type VerificationReport,
} from "../types.js";

export interface BetaReadinessDeps {
  readonly kernel: StudioKernel;
  readonly shell: StudioShell;
  readonly keyboard: KeyboardEditing;
  readonly memory: MemoryOptimizer;
  readonly ux: UxConsistencyReview;
  readonly a11y: A11yPolish;
  readonly crashReporter: CrashReporter;
  readonly feedback: BetaFeedbackStore;
  readonly optimizer?: TimelineOptimizer;
  readonly version: string;
}

/**
 * Beta readiness checklist automation for Release 0.1.
 */
export interface BetaReadiness {
  verify(deps: BetaReadinessDeps): VerificationReport;
  checklist(): readonly string[];
}

const CHECKLIST = Object.freeze([
  "Feature flag video-editing.release.0.1 enabled",
  "Editor version is 0.1.0",
  "Keyboard defaults have no conflicts",
  "UX consistency review passes",
  "Accessibility covered ops present",
  "High contrast preference available",
  "Crash reporter hook installable",
  "Beta feedback store accepts submissions",
  "Memory soft limits defined",
  "Timeline optimizer supports windowed queries",
]);

export function createBetaReadiness(): BetaReadiness {
  return {
    checklist() {
      return CHECKLIST;
    },

    verify(deps) {
      const findings: VerificationFinding[] = [];
      const checkedAt = new Date();

      function check(id: string, ok: boolean, message: string): void {
        findings.push(Object.freeze({ id, ok, message }));
      }

      check(
        "release-flag",
        deps.kernel.featureFlags.isEnabled("video-editing.release.0.1"),
        "video-editing.release.0.1 enabled",
      );

      check(
        "version",
        deps.version === "0.1.0" && VIDEO_EDITING_VERSION === "0.1.0",
        `version=${deps.version}`,
      );

      const conflicts = deps.keyboard.detectConflicts();
      check(
        "shortcut-conflicts",
        conflicts.length === 0,
        conflicts.length === 0
          ? "no default shortcut conflicts"
          : `conflicts: ${conflicts.map((c) => c.chord).join(", ")}`,
      );

      const ux = deps.ux.review();
      check("ux-consistency", ux.ok, ux.ok ? "UX consistency ok" : "UX issues");

      check(
        "a11y-coverage",
        deps.a11y.coveredOps().length >= 10,
        `covered ops=${deps.a11y.coveredOps().length}`,
      );

      check(
        "high-contrast-pref",
        typeof deps.shell.accessibility.setPreference === "function",
        "accessibility preferences API present",
      );

      let hookOk = false;
      const uninstall = deps.crashReporter.installHook(() => {
        hookOk = true;
      });
      deps.crashReporter.capture(new Error("beta-readiness-probe"), {
        probe: true,
      });
      uninstall();
      check("crash-hooks", hookOk, "crash reporter hook fired");

      const item = deps.feedback.submit({
        category: "other",
        severity: "low",
        message: "beta-readiness-probe",
      });
      check(
        "feedback-store",
        Boolean(item.id),
        `feedback id=${item.id}`,
      );

      const limits = deps.memory.limits();
      check(
        "memory-limits",
        limits.maxUndoSnapshots > 0 && limits.maxMediaCacheEntries > 0,
        "memory soft limits defined",
      );

      check(
        "windowed-queries",
        typeof deps.optimizer?.queryWindow === "function",
        deps.optimizer
          ? "optimizer.queryWindow available"
          : "optimizer not provided (session closed)",
      );

      check(
        "docs-checklist",
        CHECKLIST.length >= 8,
        `checklist items=${CHECKLIST.length}`,
      );

      const ok = findings.every((f) => f.ok);
      return Object.freeze({
        ok,
        findings: Object.freeze(findings),
        checkedAt,
      });
    },
  };
}
