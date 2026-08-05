import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { QueueJob, QueueJobStatus } from "../types.js";

export interface EnqueueExportInput {
  readonly id?: string;
  readonly projectId?: string;
  readonly assetId?: string;
  readonly targetRef?: string;
}

export interface ExportQueue {
  enqueue(input: EnqueueExportInput): QueueJob;
  get(id: string): QueueJob | undefined;
  list(filter?: { status?: QueueJobStatus }): readonly QueueJob[];
  start(id: string): QueueJob;
  complete(id: string): QueueJob;
  fail(id: string, error: string): QueueJob;
  cancel(id: string): QueueJob;
  clear(): void;
}

/**
 * Export Queue — stub job lifecycle only (no media I/O).
 */
export function createExportQueue(deps: { events: EventBus }): ExportQueue {
  const { events } = deps;
  const jobs = new Map<string, QueueJob>();
  let seq = 0;

  function setStatus(
    id: string,
    status: QueueJobStatus,
    extra?: { error?: string },
  ): QueueJob {
    const existing = jobs.get(id);
    if (!existing) {
      throw new Error(`Export job not found: ${id}`);
    }
    const now = new Date();
    const next: QueueJob = Object.freeze({
      ...existing,
      status,
      updatedAt: now,
      ...(extra?.error !== undefined ? { error: extra.error } : {}),
      ...(status === "completed" || status === "failed"
        ? { completedAt: now }
        : {}),
    });
    jobs.set(id, next);
    return next;
  }

  return {
    enqueue(input) {
      const id = input.id ?? `export_${++seq}`;
      if (jobs.has(id)) {
        throw new Error(`Export job already exists: ${id}`);
      }
      const now = new Date();
      const job: QueueJob = Object.freeze({
        id,
        kind: "export",
        status: "queued",
        createdAt: now,
        updatedAt: now,
        ...(input.projectId !== undefined ? { projectId: input.projectId } : {}),
        ...(input.assetId !== undefined ? { assetId: input.assetId } : {}),
        ...(input.targetRef !== undefined
          ? { targetRef: input.targetRef }
          : {}),
      });
      jobs.set(id, job);
      events.publish("export.queued", { jobId: id });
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
      return Object.freeze(items);
    },

    start(id) {
      const job = jobs.get(id);
      if (!job) {
        throw new Error(`Export job not found: ${id}`);
      }
      if (job.status !== "queued") {
        throw new Error(`Export job cannot start from status: ${job.status}`);
      }
      const next = setStatus(id, "running");
      events.publish("export.started", { jobId: id });
      return next;
    },

    complete(id) {
      const job = jobs.get(id);
      if (!job) {
        throw new Error(`Export job not found: ${id}`);
      }
      if (job.status !== "running" && job.status !== "queued") {
        throw new Error(
          `Export job cannot complete from status: ${job.status}`,
        );
      }
      if (job.status === "queued") {
        setStatus(id, "running");
      }
      const next = setStatus(id, "completed");
      events.publish("export.completed", { jobId: id });
      return next;
    },

    fail(id, error) {
      const job = jobs.get(id);
      if (!job) {
        throw new Error(`Export job not found: ${id}`);
      }
      const next = setStatus(id, "failed", { error });
      events.publish("export.failed", { jobId: id, error });
      return next;
    },

    cancel(id) {
      const job = jobs.get(id);
      if (!job) {
        throw new Error(`Export job not found: ${id}`);
      }
      if (job.status === "completed" || job.status === "failed") {
        throw new Error(`Export job cannot cancel from status: ${job.status}`);
      }
      return setStatus(id, "cancelled");
    },

    clear() {
      jobs.clear();
    },
  };
}
