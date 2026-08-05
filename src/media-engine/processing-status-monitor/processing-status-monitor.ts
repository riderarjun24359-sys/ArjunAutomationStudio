import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { BackgroundProcessingQueue } from "../background-processing-queue/background-processing-queue.js";
import type { MediaPipelineManager } from "../media-pipeline-manager/media-pipeline-manager.js";
import type { MediaJob, MediaJobStatus, PipelineRun } from "../types.js";

export interface ProcessingSnapshot {
  readonly checkedAt: Date;
  readonly jobs: {
    readonly queued: number;
    readonly running: number;
    readonly completed: number;
    readonly failed: number;
    readonly cancelled: number;
  };
  readonly pipelines: {
    readonly running: number;
    readonly completed: number;
    readonly failed: number;
  };
  readonly stuckJobIds: readonly string[];
}

export interface ProcessingStatusMonitor {
  /** Wire event subscriptions for status tracking */
  start(): void;
  stop(): void;
  snapshot(): ProcessingSnapshot;
  getJob(id: string): MediaJob | undefined;
  getPipelineRun(id: string): PipelineRun | undefined;
  listJobs(filter?: { status?: MediaJobStatus }): readonly MediaJob[];
  listStuckJobs(olderThanMs?: number): readonly MediaJob[];
}

export interface ProcessingStatusMonitorDeps {
  events: EventBus;
  queue: BackgroundProcessingQueue;
  pipeline: MediaPipelineManager;
}

/**
 * Processing Status Monitor — track job/pipeline status; emit Event Bus updates.
 */
export function createProcessingStatusMonitor(
  deps: ProcessingStatusMonitorDeps,
): ProcessingStatusMonitor {
  const { events, queue, pipeline } = deps;
  const unsubs: Array<() => void> = [];
  let started = false;

  function emitSnapshot(): void {
    const snap = buildSnapshot();
    events.publish("media.status.updated", {
      queued: snap.jobs.queued,
      running: snap.jobs.running,
      failed: snap.jobs.failed,
      stuck: snap.stuckJobIds.length,
    });
  }

  function buildSnapshot(): ProcessingSnapshot {
    const all = queue.list();
    const runs = pipeline.listRuns();
    const stuck = listStuck(30_000);
    return Object.freeze({
      checkedAt: new Date(),
      jobs: Object.freeze({
        queued: all.filter((j) => j.status === "queued").length,
        running: all.filter((j) => j.status === "running").length,
        completed: all.filter((j) => j.status === "completed").length,
        failed: all.filter((j) => j.status === "failed").length,
        cancelled: all.filter((j) => j.status === "cancelled").length,
      }),
      pipelines: Object.freeze({
        running: runs.filter((r) => r.status === "running").length,
        completed: runs.filter((r) => r.status === "completed").length,
        failed: runs.filter((r) => r.status === "failed").length,
      }),
      stuckJobIds: Object.freeze(stuck.map((j) => j.id)),
    });
  }

  function listStuck(olderThanMs: number): MediaJob[] {
    const now = Date.now();
    return queue
      .list({ status: "running" })
      .filter((j) => {
        const startedAt = j.startedAt?.getTime() ?? j.updatedAt.getTime();
        return now - startedAt >= olderThanMs;
      });
  }

  return {
    start() {
      if (started) return;
      started = true;
      unsubs.push(
        events.subscribe("media.job.queued", () => emitSnapshot()),
        events.subscribe("media.job.started", () => emitSnapshot()),
        events.subscribe("media.job.completed", () => emitSnapshot()),
        events.subscribe("media.job.failed", () => emitSnapshot()),
        events.subscribe("media.pipeline.started", () => emitSnapshot()),
        events.subscribe("media.pipeline.completed", () => emitSnapshot()),
        events.subscribe("media.pipeline.failed", () => emitSnapshot()),
      );
    },

    stop() {
      for (const u of unsubs) u();
      unsubs.length = 0;
      started = false;
    },

    snapshot() {
      return buildSnapshot();
    },

    getJob(id) {
      return queue.get(id);
    },

    getPipelineRun(id) {
      return pipeline.getRun(id);
    },

    listJobs(filter) {
      return queue.list(filter);
    },

    listStuckJobs(olderThanMs = 30_000) {
      return Object.freeze(listStuck(olderThanMs));
    },
  };
}
