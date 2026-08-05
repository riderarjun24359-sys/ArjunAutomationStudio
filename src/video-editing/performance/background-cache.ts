import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { WaveformService } from "../audio-waveforms/audio-waveforms.js";
import type { TimelineOptimizer } from "./timeline-optimizer.js";

export interface CacheJob {
  readonly id: string;
  readonly kind: "waveform" | "index" | "proxy-hint";
  readonly mediaId?: string;
  readonly status: "queued" | "running" | "done" | "failed";
  readonly createdAt: Date;
  readonly completedAt?: Date;
  readonly error?: string;
}

/**
 * Background cache service — logical job queue for waveforms/index warm-up.
 */
export interface BackgroundCache {
  enqueueWaveform(mediaId: string, durationMs: number): CacheJob;
  enqueueIndexRebuild(): CacheJob;
  tick(): CacheJob | undefined;
  list(): readonly CacheJob[];
  pendingCount(): number;
  clear(): void;
}

export function createBackgroundCache(deps: {
  events: EventBus;
  sessionId: () => string;
  waveforms: WaveformService;
  optimizer: TimelineOptimizer;
  maxJobs?: number;
}): BackgroundCache {
  const { events, sessionId, waveforms, optimizer } = deps;
  const maxJobs = deps.maxJobs ?? 128;
  const jobs: CacheJob[] = [];
  const queue: Array<() => void> = [];
  let seq = 0;

  function enqueue(
    kind: CacheJob["kind"],
    run: () => void,
    mediaId?: string,
  ): CacheJob {
    if (jobs.length >= maxJobs) {
      jobs.shift();
    }
    const id = `cache-${++seq}`;
    const job: CacheJob = Object.freeze({
      id,
      kind,
      status: "queued",
      createdAt: new Date(),
      ...(mediaId !== undefined ? { mediaId } : {}),
    });
    jobs.push(job);
    queue.push(() => {
      const idx = jobs.findIndex((j) => j.id === id);
      if (idx >= 0) {
        jobs[idx] = Object.freeze({
          ...jobs[idx]!,
          status: "running",
        });
      }
      try {
        run();
        if (idx >= 0) {
          jobs[idx] = Object.freeze({
            ...jobs[idx]!,
            status: "done",
            completedAt: new Date(),
          });
        }
      } catch (err) {
        if (idx >= 0) {
          jobs[idx] = Object.freeze({
            ...jobs[idx]!,
            status: "failed",
            completedAt: new Date(),
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }
      events.publish("video-editing.cache.job", {
        sessionId: sessionId(),
        jobId: id,
        kind,
        status: jobs.find((j) => j.id === id)?.status ?? "failed",
      });
    });
    return job;
  }

  return {
    enqueueWaveform(mediaId, durationMs) {
      return enqueue(
        "waveform",
        () => {
          waveforms.generate(mediaId, durationMs);
        },
        mediaId,
      );
    },

    enqueueIndexRebuild() {
      return enqueue("index", () => {
        optimizer.rebuildIndex();
      });
    },

    tick() {
      const next = queue.shift();
      if (!next) {
        return undefined;
      }
      const before = jobs.filter((j) => j.status === "queued").length;
      next();
      return jobs.find((j) => j.status === "done" || j.status === "failed");
      void before;
    },

    list() {
      return Object.freeze([...jobs]);
    },

    pendingCount() {
      return queue.length;
    },

    clear() {
      jobs.length = 0;
      queue.length = 0;
    },
  };
}
