import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { BackgroundProcessingQueue } from "../background-processing-queue/background-processing-queue.js";
import type { MediaMetadataExtraction } from "../media-metadata-extraction/media-metadata-extraction.js";
import type { MediaRegistry } from "../media-registry/media-registry.js";
import type { MediaValidation } from "../media-validation/media-validation.js";
import type { PreviewGenerator } from "../preview-generator/preview-generator.js";
import type { ProxyMediaManager } from "../proxy-media-manager/proxy-media-manager.js";
import type { ThumbnailGenerator } from "../thumbnail-generator/thumbnail-generator.js";
import type {
  MediaJobStatus,
  MediaPipelineStage,
  PipelineDefinition,
  PipelineRun,
} from "../types.js";

export interface DefinePipelineInput {
  readonly id: string;
  readonly name: string;
  readonly stages?: readonly MediaPipelineStage[];
}

export interface MediaPipelineManager {
  define(input: DefinePipelineInput): PipelineDefinition;
  getDefinition(id: string): PipelineDefinition | undefined;
  listDefinitions(): readonly PipelineDefinition[];
  /** Enqueue and orchestrate a pipeline run for media */
  run(pipelineId: string, mediaId: string): Promise<PipelineRun>;
  getRun(id: string): PipelineRun | undefined;
  listRuns(filter?: {
    mediaId?: string;
    status?: MediaJobStatus;
  }): readonly PipelineRun[];
  clear(): void;
}

export interface MediaPipelineManagerDeps {
  events: EventBus;
  mediaRegistry: MediaRegistry;
  queue: BackgroundProcessingQueue;
  validation: MediaValidation;
  metadata: MediaMetadataExtraction;
  thumbnails: ThumbnailGenerator;
  previews: PreviewGenerator;
  proxies: ProxyMediaManager;
}

export const DEFAULT_PIPELINE_STAGES: readonly MediaPipelineStage[] = [
  "validate",
  "metadata",
  "thumbnail",
  "preview",
  "proxy",
];

/**
 * Media Pipeline Manager — orchestrate validate → metadata → thumbnail → preview → proxy.
 */
export function createMediaPipelineManager(
  deps: MediaPipelineManagerDeps,
): MediaPipelineManager {
  const {
    events,
    mediaRegistry,
    queue,
    validation,
    metadata,
    thumbnails,
    previews,
    proxies,
  } = deps;

  const definitions = new Map<string, PipelineDefinition>();
  const runs = new Map<string, PipelineRun>();
  let runSeq = 0;

  function updateRun(
    id: string,
    patch: Partial<{
      status: MediaJobStatus;
      currentStage: MediaPipelineStage;
      completedStages: readonly MediaPipelineStage[];
      jobIds: readonly string[];
      error: string;
    }>,
  ): PipelineRun {
    const existing = runs.get(id);
    if (!existing) {
      throw new Error(`Pipeline run not found: ${id}`);
    }
    const next: PipelineRun = Object.freeze({
      id: existing.id,
      pipelineId: existing.pipelineId,
      mediaId: existing.mediaId,
      status: patch.status ?? existing.status,
      completedStages: Object.freeze([
        ...(patch.completedStages ?? existing.completedStages),
      ]),
      jobIds: Object.freeze([...(patch.jobIds ?? existing.jobIds)]),
      createdAt: existing.createdAt,
      updatedAt: new Date(),
      ...(patch.currentStage !== undefined
        ? { currentStage: patch.currentStage }
        : existing.currentStage !== undefined && patch.status !== "completed"
          ? { currentStage: existing.currentStage }
          : {}),
      ...(patch.error !== undefined
        ? { error: patch.error }
        : existing.error !== undefined
          ? { error: existing.error }
          : {}),
    });
    runs.set(id, next);
    return next;
  }

  async function executeStage(
    stage: MediaPipelineStage,
    mediaId: string,
    runId: string,
  ): Promise<string> {
    const job = queue.enqueue({
      kind: stage,
      mediaId,
      pipelineId: runId,
      stage,
      handler: async () => {
        switch (stage) {
          case "validate": {
            const result = validation.validate(mediaId);
            if (!result.ok) {
              const msg = result.issues
                .filter((i) => i.severity === "error")
                .map((i) => i.message)
                .join("; ");
              throw new Error(msg || "Validation failed");
            }
            break;
          }
          case "metadata":
            await metadata.extract(mediaId);
            break;
          case "thumbnail":
            await thumbnails.generate({ mediaId });
            break;
          case "preview":
            await previews.generate({ mediaId });
            break;
          case "proxy":
            await proxies.createProxyArtifact(mediaId);
            break;
          default: {
            const _exhaustive: never = stage;
            throw new Error(`Unknown stage: ${String(_exhaustive)}`);
          }
        }
      },
    });

    const final = await queue.processJob(job.id);
    if (final.status === "failed") {
      throw new Error(final.error ?? `Stage ${stage} failed`);
    }
    if (final.status !== "completed") {
      throw new Error(
        `Stage ${stage} did not complete (status=${final.status})`,
      );
    }
    return job.id;
  }

  return {
    define(input) {
      if (definitions.has(input.id)) {
        throw new Error(`Pipeline already defined: ${input.id}`);
      }
      const def: PipelineDefinition = Object.freeze({
        id: input.id,
        name: input.name,
        stages: Object.freeze([
          ...(input.stages ?? DEFAULT_PIPELINE_STAGES),
        ]),
      });
      definitions.set(def.id, def);
      return def;
    },

    getDefinition(id) {
      return definitions.get(id);
    },

    listDefinitions() {
      return Object.freeze([...definitions.values()]);
    },

    async run(pipelineId, mediaId) {
      const def = definitions.get(pipelineId);
      if (!def) {
        throw new Error(`Pipeline not found: ${pipelineId}`);
      }
      if (!mediaRegistry.has(mediaId)) {
        throw new Error(`Media not found: ${mediaId}`);
      }

      const runId = `prun_${++runSeq}`;
      const run: PipelineRun = Object.freeze({
        id: runId,
        pipelineId,
        mediaId,
        status: "running",
        completedStages: Object.freeze([]),
        jobIds: Object.freeze([]),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      runs.set(runId, run);
      events.publish("media.pipeline.started", {
        pipelineRunId: runId,
        pipelineId,
        mediaId,
      });

      const completed: MediaPipelineStage[] = [];
      const jobIds: string[] = [];

      try {
        for (const stage of def.stages) {
          updateRun(runId, { currentStage: stage, jobIds, completedStages: completed });
          events.publish("media.pipeline.stage", {
            pipelineRunId: runId,
            stage,
            mediaId,
          });
          const jobId = await executeStage(stage, mediaId, runId);
          jobIds.push(jobId);
          completed.push(stage);
          updateRun(runId, {
            completedStages: completed,
            jobIds,
          });
        }
        const done = updateRun(runId, {
          status: "completed",
          completedStages: completed,
          jobIds,
        });
        events.publish("media.pipeline.completed", {
          pipelineRunId: runId,
          pipelineId,
          mediaId,
        });
        return done;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const failed = updateRun(runId, {
          status: "failed",
          error: message,
          completedStages: completed,
          jobIds,
        });
        events.publish("media.pipeline.failed", {
          pipelineRunId: runId,
          pipelineId,
          mediaId,
          error: message,
        });
        return failed;
      }
    },

    getRun(id) {
      return runs.get(id);
    },

    listRuns(filter) {
      let items = [...runs.values()];
      if (filter?.mediaId) {
        items = items.filter((r) => r.mediaId === filter.mediaId);
      }
      if (filter?.status) {
        items = items.filter((r) => r.status === filter.status);
      }
      return Object.freeze(items);
    },

    clear() {
      definitions.clear();
      runs.clear();
    },
  };
}
