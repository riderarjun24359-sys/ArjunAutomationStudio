import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MediaJob, MediaJobKind, MediaJobStatus } from "../types.js";

export interface EnqueueMediaJobInput {
  readonly id?: string;
  readonly kind: MediaJobKind;
  readonly mediaId?: string;
  readonly pipelineId?: string;
  readonly stage?: MediaJob["stage"];
  readonly payload?: Readonly<Record<string, unknown>>;
  readonly handler?: MediaJobHandler;
}

export type MediaJobHandler = (job: MediaJob) => void | Promise<void>;

export interface BackgroundProcessingQueue {
  enqueue(input: EnqueueMediaJobInput): MediaJob;
  get(id: string): MediaJob | undefined;
  list(filter?: {
    status?: MediaJobStatus;
    kind?: MediaJobKind;
    mediaId?: string;
  }): readonly MediaJob[];
  /** Process next queued job asynchronously */
  processNext(): Promise<MediaJob | undefined>;
  /** Process a specific queued job by id */
  processJob(id: string): Promise<MediaJob>;
  /** Drain all queued jobs */
  drain(): Promise<readonly MediaJob[]>;
  /** Start auto-processing loop (in-process) */
  start(): void;
  stop(): void;
  fail(id: string, error: string): MediaJob;
  cancel(id: string): MediaJob;
  clear(): void;
  size(filter?: { status?: MediaJobStatus }): number;
}

export interface BackgroundProcessingQueueDeps {
  events: EventBus;
  /** Max retained terminal jobs (completed/failed/cancelled). Default 200. */
  maxRetainedTerminalJobs?: number;
}

/**
 * Background Processing Queue — in-process async job queue for media work.
 */
export function createBackgroundProcessingQueue(
  deps: BackgroundProcessingQueueDeps,
): BackgroundProcessingQueue {
  const { events } = deps;
  const maxRetainedTerminalJobs = deps.maxRetainedTerminalJobs ?? 200;
  const jobs = new Map<string, MediaJob>();
  const handlers = new Map<string, MediaJobHandler>();
  const order: string[] = [];
  let seq = 0;
  let auto = false;
  let pumping = false;

  function pruneTerminalJobs(): void {
    const terminal = [...jobs.values()].filter(
      (j) =>
        j.status === "completed" ||
        j.status === "failed" ||
        j.status === "cancelled",
    );
    if (terminal.length <= maxRetainedTerminalJobs) {
      return;
    }
    terminal.sort(
      (a, b) =>
        (a.completedAt?.getTime() ?? a.updatedAt.getTime()) -
        (b.completedAt?.getTime() ?? b.updatedAt.getTime()),
    );
    const drop = terminal.length - maxRetainedTerminalJobs;
    for (let i = 0; i < drop; i += 1) {
      const job = terminal[i];
      if (!job) continue;
      jobs.delete(job.id);
      handlers.delete(job.id);
    }
  }

  function setJob(next: MediaJob): MediaJob {
    jobs.set(next.id, next);
    return next;
  }

  function mark(
    id: string,
    status: MediaJobStatus,
    extra?: { error?: string },
  ): MediaJob {
    const existing = jobs.get(id);
    if (!existing) {
      throw new Error(`Media job not found: ${id}`);
    }
    const now = new Date();
    const next: MediaJob = Object.freeze({
      id: existing.id,
      kind: existing.kind,
      status,
      createdAt: existing.createdAt,
      updatedAt: now,
      ...(existing.mediaId !== undefined ? { mediaId: existing.mediaId } : {}),
      ...(existing.pipelineId !== undefined
        ? { pipelineId: existing.pipelineId }
        : {}),
      ...(existing.stage !== undefined ? { stage: existing.stage } : {}),
      ...(existing.payload !== undefined ? { payload: existing.payload } : {}),
      ...(existing.startedAt !== undefined || status === "running"
        ? { startedAt: existing.startedAt ?? now }
        : {}),
      ...(status === "completed" ||
      status === "failed" ||
      status === "cancelled"
        ? { completedAt: now }
        : existing.completedAt !== undefined
          ? { completedAt: existing.completedAt }
          : {}),
      ...(extra?.error !== undefined
        ? { error: extra.error }
        : existing.error !== undefined && status === "failed"
          ? { error: existing.error }
          : {}),
    });
    return setJob(next);
  }

  async function pump(): Promise<void> {
    if (pumping) return;
    pumping = true;
    try {
      while (auto) {
        const done = await processOne();
        if (!done) break;
      }
    } finally {
      pumping = false;
    }
  }

  async function runJob(nextId: string): Promise<MediaJob> {
    const existing = jobs.get(nextId);
    if (!existing) {
      throw new Error(`Media job not found: ${nextId}`);
    }
    if (existing.status !== "queued") {
      throw new Error(
        `Media job cannot process from status: ${existing.status}`,
      );
    }

    const idx = order.indexOf(nextId);
    if (idx >= 0) order.splice(idx, 1);

    const running = mark(nextId, "running");
    events.publish("media.job.started", {
      jobId: running.id,
      kind: running.kind,
    });

    try {
      const handler = handlers.get(nextId);
      if (handler) {
        await handler(running);
      }
      const completed = mark(nextId, "completed");
      handlers.delete(nextId);
      pruneTerminalJobs();
      events.publish("media.job.completed", {
        jobId: completed.id,
        kind: completed.kind,
      });
      return completed;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const failed = mark(nextId, "failed", { error: message });
      handlers.delete(nextId);
      pruneTerminalJobs();
      events.publish("media.job.failed", {
        jobId: failed.id,
        kind: failed.kind,
        error: message,
      });
      return failed;
    }
  }

  async function processOne(): Promise<MediaJob | undefined> {
    const nextId = order.find((id) => jobs.get(id)?.status === "queued");
    if (!nextId) return undefined;
    return runJob(nextId);
  }

  const queue: BackgroundProcessingQueue = {
    enqueue(input) {
      const id = input.id ?? `mjob_${++seq}`;
      if (jobs.has(id)) {
        throw new Error(`Media job already exists: ${id}`);
      }
      const now = new Date();
      const job: MediaJob = Object.freeze({
        id,
        kind: input.kind,
        status: "queued",
        createdAt: now,
        updatedAt: now,
        ...(input.mediaId !== undefined ? { mediaId: input.mediaId } : {}),
        ...(input.pipelineId !== undefined
          ? { pipelineId: input.pipelineId }
          : {}),
        ...(input.stage !== undefined ? { stage: input.stage } : {}),
        ...(input.payload !== undefined ? { payload: input.payload } : {}),
      });
      jobs.set(id, job);
      order.push(id);
      if (input.handler) {
        handlers.set(id, input.handler);
      }
      events.publish("media.job.queued", { jobId: id, kind: job.kind });
      if (auto) {
        void pump();
      }
      return job;
    },

    get(id) {
      return jobs.get(id);
    },

    list(filter) {
      let items = [...jobs.values()];
      if (filter?.status) {
        items = items.filter((j) => j.status === filter.status);
      }
      if (filter?.kind) {
        items = items.filter((j) => j.kind === filter.kind);
      }
      if (filter?.mediaId) {
        items = items.filter((j) => j.mediaId === filter.mediaId);
      }
      return Object.freeze(items);
    },

    processNext() {
      return processOne();
    },

    processJob(id) {
      return runJob(id);
    },

    async drain() {
      const results: MediaJob[] = [];
      for (;;) {
        const job = await processOne();
        if (!job) break;
        results.push(job);
      }
      return Object.freeze(results);
    },

    start() {
      auto = true;
      void pump();
    },

    stop() {
      auto = false;
    },

    fail(id, error) {
      const job = jobs.get(id);
      if (!job) throw new Error(`Media job not found: ${id}`);
      const failed = mark(id, "failed", { error });
      events.publish("media.job.failed", {
        jobId: id,
        kind: failed.kind,
        error,
      });
      return failed;
    },

    cancel(id) {
      const job = jobs.get(id);
      if (!job) throw new Error(`Media job not found: ${id}`);
      if (job.status === "completed" || job.status === "failed") {
        throw new Error(`Media job cannot cancel from status: ${job.status}`);
      }
      const idx = order.indexOf(id);
      if (idx >= 0) order.splice(idx, 1);
      return mark(id, "cancelled");
    },

    clear() {
      jobs.clear();
      handlers.clear();
      order.length = 0;
      auto = false;
    },

    size(filter) {
      if (!filter?.status) return jobs.size;
      return [...jobs.values()].filter((j) => j.status === filter.status).length;
    },
  };

  return queue;
}
