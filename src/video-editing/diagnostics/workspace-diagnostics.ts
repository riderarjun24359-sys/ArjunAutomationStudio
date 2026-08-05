import type { MediaDiagnostics } from "../../media-engine/media-diagnostics/media-diagnostics.js";
import type { MemoryOptimizer } from "../performance/memory.js";
import type { SmartMediaCache } from "../performance/smart-media-cache.js";
import type { TimelineOptimizer } from "../performance/timeline-optimizer.js";
import type { AutosaveStore } from "../autosave/autosave.js";
import type { EditErrorBoundary } from "../recovery/error-boundary.js";
import type { CrashReporter } from "./crash-reporter.js";
import type { VideoWorkspaceLogger } from "./logger.js";

export interface WorkspaceDiagnosticFinding {
  readonly id: string;
  readonly category:
    | "performance"
    | "memory"
    | "autosave"
    | "recovery"
    | "cache"
    | "media"
    | "crash"
    | "other";
  readonly severity: "error" | "warning" | "info";
  readonly message: string;
}

export interface WorkspaceDiagnosticReport {
  readonly id: string;
  readonly generatedAt: Date;
  readonly findings: readonly WorkspaceDiagnosticFinding[];
  readonly summary: Readonly<{
    errors: number;
    warnings: number;
    infos: number;
  }>;
}

/**
 * Video workspace diagnostics — combines logger, memory, cache, media diagnostics patterns.
 */
export interface WorkspaceDiagnostics {
  collect(): WorkspaceDiagnosticReport;
  listFindings(): readonly WorkspaceDiagnosticFinding[];
  clear(): void;
}

export function createWorkspaceDiagnostics(deps: {
  logger: VideoWorkspaceLogger;
  memory: MemoryOptimizer;
  optimizer: () => TimelineOptimizer | undefined;
  smartCache: () => SmartMediaCache | undefined;
  autosave: () => AutosaveStore | undefined;
  errorBoundary: () => EditErrorBoundary | undefined;
  crashReporter: CrashReporter;
  mediaDiagnostics?: MediaDiagnostics;
}): WorkspaceDiagnostics {
  let last: WorkspaceDiagnosticFinding[] = [];
  let seq = 0;
  let findingSeq = 0;

  function finding(
    partial: Omit<WorkspaceDiagnosticFinding, "id">,
  ): WorkspaceDiagnosticFinding {
    return Object.freeze({
      id: `wdiag-${++findingSeq}`,
      ...partial,
    });
  }

  return {
    collect() {
      const findings: WorkspaceDiagnosticFinding[] = [];
      const optimizer = deps.optimizer();
      const smartCache = deps.smartCache();
      const autosave = deps.autosave();
      const boundary = deps.errorBoundary();

      if (optimizer) {
        const count = optimizer.clipCount();
        if (count > 10_000) {
          findings.push(
            finding({
              category: "performance",
              severity: "info",
              message: `Large timeline indexed: ${count} clips`,
            }),
          );
        }
        const strategy = optimizer.memoryStrategy();
        if (!strategy.preferProxyPreview) {
          findings.push(
            finding({
              category: "performance",
              severity: "warning",
              message: "Proxy preview preference disabled",
            }),
          );
        }
      }

      if (smartCache) {
        const stats = smartCache.stats();
        if (stats.evictions > 0) {
          findings.push(
            finding({
              category: "cache",
              severity: "info",
              message: `Smart cache evictions=${stats.evictions} hits=${stats.hits}`,
            }),
          );
        }
        if (stats.entries >= smartCache.maxEntries()) {
          findings.push(
            finding({
              category: "cache",
              severity: "warning",
              message: "Smart media cache at max entries",
            }),
          );
        }
      }

      if (autosave) {
        const retry = autosave.retryStats();
        if (retry.failures > 0) {
          findings.push(
            finding({
              category: "autosave",
              severity: "warning",
              message: `Autosave failures=${retry.failures}${retry.lastError ? `: ${retry.lastError}` : ""}`,
            }),
          );
        }
        if (!autosave.latestSafePayload() && autosave.list().length > 0) {
          findings.push(
            finding({
              category: "autosave",
              severity: "error",
              message: "Autosave safe payload missing despite records",
            }),
          );
        }
      }

      if (boundary) {
        for (const err of boundary.listErrors()) {
          findings.push(
            finding({
              category: "recovery",
              severity: err.recovered ? "warning" : "error",
              message: `Edit error in ${err.op}: ${err.message}`,
            }),
          );
        }
      }

      for (const crash of deps.crashReporter.list()) {
        findings.push(
          finding({
            category: "crash",
            severity: "error",
            message: crash.message,
          }),
        );
      }

      const logErrors = deps.logger.list({ level: "error" });
      if (logErrors.length > 20) {
        findings.push(
          finding({
            category: "other",
            severity: "warning",
            message: `Elevated error log volume: ${logErrors.length}`,
          }),
        );
      }

      if (deps.mediaDiagnostics) {
        const mediaReport = deps.mediaDiagnostics.collect({
          checkMissingProxies: true,
        });
        for (const f of mediaReport.findings.slice(0, 20)) {
          findings.push(
            finding({
              category: "media",
              severity: f.severity,
              message: f.message,
            }),
          );
        }
      }

      const pressure = deps.memory.assessPressure({
        undoDepth: 0,
        recoveryCount: 0,
        waveformCount: 0,
        mediaCacheCount: smartCache?.stats().entries ?? 0,
        clipCount: optimizer?.clipCount() ?? 0,
      });
      if (pressure.level !== "ok") {
        findings.push(
          finding({
            category: "memory",
            severity: pressure.level === "critical" ? "error" : "warning",
            message: `Memory pressure ${pressure.level} (score=${pressure.score})`,
          }),
        );
      }

      last = findings;
      const summary = {
        errors: findings.filter((f) => f.severity === "error").length,
        warnings: findings.filter((f) => f.severity === "warning").length,
        infos: findings.filter((f) => f.severity === "info").length,
      };
      return Object.freeze({
        id: `wrep-${++seq}`,
        generatedAt: new Date(),
        findings: Object.freeze([...findings]),
        summary: Object.freeze(summary),
      });
    },

    listFindings() {
      return Object.freeze([...last]);
    },

    clear() {
      last = [];
    },
  };
}
