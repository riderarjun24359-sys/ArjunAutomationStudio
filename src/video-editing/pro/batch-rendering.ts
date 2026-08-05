/**
 * Batch rendering — queue export jobs with presets and progress.
 */

export type RenderStatus = "queued" | "rendering" | "done" | "failed" | "cancelled";

export interface BatchRenderJob {
  readonly id: string;
  readonly sequenceId: string;
  readonly presetId: string;
  readonly status: RenderStatus;
  readonly progress: number;
  readonly outputPath?: string;
  readonly error?: string;
}

export interface BatchRenderingService {
  enqueue(input: {
    id?: string;
    sequenceId: string;
    presetId: string;
  }): BatchRenderJob;
  tick(id: string, progressDelta?: number): BatchRenderJob;
  cancel(id: string): BatchRenderJob;
  get(id: string): BatchRenderJob | undefined;
  list(status?: RenderStatus): readonly BatchRenderJob[];
  clear(): void;
}

let seq = 0;

export function createBatchRenderingService(): BatchRenderingService {
  const jobs = new Map<string, BatchRenderJob>();

  function require(id: string): BatchRenderJob {
    const j = jobs.get(id);
    if (!j) throw new Error(`Unknown render job: ${id}`);
    return j;
  }

  return {
    enqueue(input) {
      const id = input.id ?? `render-${++seq}`;
      const job: BatchRenderJob = {
        id,
        sequenceId: input.sequenceId,
        presetId: input.presetId,
        status: "queued",
        progress: 0,
      };
      jobs.set(id, job);
      return job;
    },
    tick(id, progressDelta = 0.25) {
      const cur = require(id);
      if (cur.status === "done" || cur.status === "cancelled" || cur.status === "failed") {
        return cur;
      }
      const progress = Math.min(1, cur.progress + progressDelta);
      const status: RenderStatus =
        progress >= 1 ? "done" : cur.status === "queued" ? "rendering" : "rendering";
      const next: BatchRenderJob = {
        ...cur,
        progress,
        status,
        ...(status === "done"
          ? { outputPath: `exports/${cur.sequenceId}-${cur.presetId}.mp4` }
          : {}),
      };
      jobs.set(id, next);
      return next;
    },
    cancel(id) {
      const cur = require(id);
      if (cur.status === "done") return cur;
      const next: BatchRenderJob = { ...cur, status: "cancelled" };
      jobs.set(id, next);
      return next;
    },
    get(id) {
      return jobs.get(id);
    },
    list(status) {
      const list = status
        ? [...jobs.values()].filter((j) => j.status === status)
        : [...jobs.values()];
      return Object.freeze(list);
    },
    clear() {
      jobs.clear();
    },
  };
}
