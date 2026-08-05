import type { BackgroundProcessingQueue } from "../background-processing-queue/background-processing-queue.js";
import type { MediaPipelineManager } from "../media-pipeline-manager/media-pipeline-manager.js";
import type { MediaRegistry } from "../media-registry/media-registry.js";
import type { MediaValidation } from "../media-validation/media-validation.js";
import type { ProxyMediaManager } from "../proxy-media-manager/proxy-media-manager.js";
import type { ProcessingStatusMonitor } from "../processing-status-monitor/processing-status-monitor.js";
import type {
  DiagnosticFinding,
  DiagnosticReport,
} from "../types.js";

export interface MediaDiagnostics {
  collect(options?: {
    mediaIds?: readonly string[];
    stuckOlderThanMs?: number;
    checkMissingProxies?: boolean;
  }): DiagnosticReport;
  listFindings(): readonly DiagnosticFinding[];
  clear(): void;
}

export interface MediaDiagnosticsDeps {
  mediaRegistry: MediaRegistry;
  validation: MediaValidation;
  queue: BackgroundProcessingQueue;
  pipeline: MediaPipelineManager;
  proxies: ProxyMediaManager;
  status: ProcessingStatusMonitor;
}

/**
 * Media Diagnostics — validation failures, stuck jobs, missing proxies, pipeline errors.
 */
export function createMediaDiagnostics(
  deps: MediaDiagnosticsDeps,
): MediaDiagnostics {
  const { mediaRegistry, validation, queue, pipeline, proxies, status } = deps;
  let lastFindings: DiagnosticFinding[] = [];
  let reportSeq = 0;
  let findingSeq = 0;

  function finding(
    partial: Omit<DiagnosticFinding, "id" | "createdAt">,
  ): DiagnosticFinding {
    return Object.freeze({
      id: `diag_${++findingSeq}`,
      createdAt: new Date(),
      ...partial,
    });
  }

  return {
    collect(options = {}) {
      const findings: DiagnosticFinding[] = [];
      const mediaIds =
        options.mediaIds ?? mediaRegistry.list().map((m) => m.id);
      const stuckOlderThanMs = options.stuckOlderThanMs ?? 30_000;
      const checkMissingProxies = options.checkMissingProxies !== false;

      for (const mediaId of mediaIds) {
        const result = validation.validate(mediaId);
        for (const issue of result.issues) {
          if (issue.severity === "error" || issue.severity === "warning") {
            findings.push(
              finding({
                category: "validation",
                severity: issue.severity === "error" ? "error" : "warning",
                message: issue.message,
                mediaId,
                details: { code: issue.code },
              }),
            );
          }
        }

        if (checkMissingProxies) {
          const media = mediaRegistry.get(mediaId);
          if (
            media &&
            (media.kind === "video" || media.kind === "audio") &&
            !proxies.hasProxy(mediaId)
          ) {
            findings.push(
              finding({
                category: "missing-proxy",
                severity: "warning",
                message: `No proxy linked or generated for media ${mediaId}`,
                mediaId,
              }),
            );
          }
        }
      }

      for (const job of status.listStuckJobs(stuckOlderThanMs)) {
        findings.push(
          finding({
            category: "stuck-job",
            severity: "error",
            message: `Job ${job.id} appears stuck in running state`,
            jobId: job.id,
            ...(job.mediaId !== undefined ? { mediaId: job.mediaId } : {}),
          }),
        );
      }

      for (const job of queue.list({ status: "failed" })) {
        findings.push(
          finding({
            category: "other",
            severity: "error",
            message: job.error ?? `Job ${job.id} failed`,
            jobId: job.id,
            ...(job.mediaId !== undefined ? { mediaId: job.mediaId } : {}),
          }),
        );
      }

      for (const run of pipeline.listRuns({ status: "failed" })) {
        findings.push(
          finding({
            category: "pipeline",
            severity: "error",
            message: run.error ?? `Pipeline run ${run.id} failed`,
            pipelineRunId: run.id,
            mediaId: run.mediaId,
          }),
        );
      }

      lastFindings = findings;
      const summary = {
        errors: findings.filter((f) => f.severity === "error").length,
        warnings: findings.filter((f) => f.severity === "warning").length,
        infos: findings.filter((f) => f.severity === "info").length,
      };

      return Object.freeze({
        id: `drep_${++reportSeq}`,
        generatedAt: new Date(),
        findings: Object.freeze([...findings]),
        summary: Object.freeze(summary),
      });
    },

    listFindings() {
      return Object.freeze([...lastFindings]);
    },

    clear() {
      lastFindings = [];
    },
  };
}
