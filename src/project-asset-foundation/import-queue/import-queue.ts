import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { QueueJob, QueueJobStatus } from "../types.js";

export interface EnqueueImportInput {
  readonly id?: string;
  readonly projectId?: string;
  readonly assetId?: string;
  readonly sourceRef?: string;
}

export interface ImportQueue {
  enqueue(input: EnqueueImportInput): QueueJob;
  get(id: string): QueueJob | undefined;
  list(filter?: { status?: QueueJobStatus }): readonly QueueJob[];
  start(id: string): QueueJob;
  complete(id: string): QueueJob;
  fail(id: string, error: string): QueueJob;
  cancel(id: string): QueueJob;
  clear(): void;
}

/**
 * Import Queue — stub job lifecycle only (no media I/O).
 */
export function createImportQueue(deps: { events: EventBus }): ImportQueue {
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
      throw new Error(`Import job not found: ${id}`);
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
      const id = input.id ?? `import_${++seq}`;
      if (jobs.has(id)) {
        throw new Error(`Import job already exists: ${id}`);
      }
      const now = new Date();
      const job: QueueJob = Object.freeze({
        id,
        kind: "import",
        status: "queued",
        createdAt: now,
        updatedAt: now,
        ...(input.projectId !== undefined ? { projectId: input.projectId } : {}),
        ...(input.assetId !== undefined ? { assetId: input.assetId } : {}),
        ...(input.sourceRef !== undefined
          ? { sourceRef: input.sourceRef }
          : {}),
      });
      jobs.set(id, job);
      events.publish("import.queued", { jobId: id });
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
        throw new Error(`Import job not found: ${id}`);
      }
      if (job.status !== "queued") {
        throw new Error(`Import job cannot start from status: ${job.status}`);
      }
      const next = setStatus(id, "running");
      events.publish("import.started", { jobId: id });
      return next;
    },

    complete(id) {
      const job = jobs.get(id);
      if (!job) {
        throw new Error(`Import job not found: ${id}`);
      }
      if (job.status !== "running" && job.status !== "queued") {
        throw new Error(
          `Import job cannot complete from status: ${job.status}`,
        );
      }
      if (job.status === "queued") {
        setStatus(id, "running");
      }
      const next = setStatus(id, "completed");
      events.publish("import.completed", { jobId: id });
      return next;
    },

    fail(id, error) {
      const job = jobs.get(id);
      if (!job) {
        throw new Error(`Import job not found: ${id}`);
      }
      const next = setStatus(id, "failed", { error });
      events.publish("import.failed", { jobId: id, error });
      return next;
    },

    cancel(id) {
      const job = jobs.get(id);
      if (!job) {
        throw new Error(`Import job not found: ${id}`);
      }
      if (job.status === "completed" || job.status === "failed") {
        throw new Error(`Import job cannot cancel from status: ${job.status}`);
      }
      return setStatus(id, "cancelled");
    },

    clear() {
      jobs.clear();
    },
  };
}
