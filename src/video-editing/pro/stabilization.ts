/**
 * Stabilization — clip stabilize jobs with strength and crop result.
 */

export type StabilizeMode = "smooth" | "lock" | "no-roll";

export interface StabilizeJob {
  readonly id: string;
  readonly clipId: string;
  readonly mode: StabilizeMode;
  readonly strength: number;
  readonly status: "queued" | "running" | "done" | "failed";
  readonly cropPct?: number;
  readonly message?: string;
}

export interface StabilizationService {
  enqueue(input: {
    id?: string;
    clipId: string;
    mode?: StabilizeMode;
    strength?: number;
  }): StabilizeJob;
  run(id: string): StabilizeJob;
  get(id: string): StabilizeJob | undefined;
  list(clipId?: string): readonly StabilizeJob[];
  clear(): void;
}

let seq = 0;

export function createStabilizationService(): StabilizationService {
  const jobs = new Map<string, StabilizeJob>();

  function require(id: string): StabilizeJob {
    const j = jobs.get(id);
    if (!j) throw new Error(`Unknown stabilize job: ${id}`);
    return j;
  }

  return {
    enqueue(input) {
      const id = input.id ?? `stab-${++seq}`;
      const strength = Math.min(1, Math.max(0, input.strength ?? 0.5));
      const job: StabilizeJob = {
        id,
        clipId: input.clipId,
        mode: input.mode ?? "smooth",
        strength,
        status: "queued",
      };
      jobs.set(id, job);
      return job;
    },
    run(id) {
      const cur = require(id);
      if (cur.status === "done") return cur;
      const cropPct = Math.round(cur.strength * 12 * 10) / 10;
      const next: StabilizeJob = {
        ...cur,
        status: "done",
        cropPct,
        message: `Stabilized (${cur.mode}) crop ${cropPct}%`,
      };
      jobs.set(id, next);
      return next;
    },
    get(id) {
      return jobs.get(id);
    },
    list(clipId) {
      const list = clipId
        ? [...jobs.values()].filter((j) => j.clipId === clipId)
        : [...jobs.values()];
      return Object.freeze(list);
    },
    clear() {
      jobs.clear();
    },
  };
}
