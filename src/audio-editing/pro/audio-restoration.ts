/**
 * Audio restoration — denoise / declick / dehum job model.
 */

export type RestorationKind = "denoise" | "declick" | "dehum" | "de-reverb";

export interface RestorationJob {
  readonly id: string;
  readonly clipId: string;
  readonly kind: RestorationKind;
  readonly strength: number;
  readonly status: "queued" | "done" | "failed";
  readonly reductionDb?: number;
}

export interface AudioRestorationService {
  enqueue(input: {
    id?: string;
    clipId: string;
    kind: RestorationKind;
    strength?: number;
  }): RestorationJob;
  run(id: string): RestorationJob;
  list(clipId?: string): readonly RestorationJob[];
  clear(): void;
}

let seq = 0;

export function createAudioRestorationService(): AudioRestorationService {
  const jobs = new Map<string, RestorationJob>();

  return {
    enqueue(input) {
      const id = input.id ?? `arest-${++seq}`;
      const strength = Math.min(1, Math.max(0, input.strength ?? 0.5));
      const job: RestorationJob = {
        id,
        clipId: input.clipId,
        kind: input.kind,
        strength,
        status: "queued",
      };
      jobs.set(id, job);
      return job;
    },
    run(id) {
      const cur = jobs.get(id);
      if (!cur) throw new Error(`Unknown restoration job: ${id}`);
      if (cur.status === "done") return cur;
      const reductionDb = Math.round(cur.strength * 12 * 10) / 10;
      const next: RestorationJob = {
        ...cur,
        status: "done",
        reductionDb,
      };
      jobs.set(id, next);
      return next;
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
