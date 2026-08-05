import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MediaRegistry } from "../../media-engine/media-registry/media-registry.js";
import type { AssetRegistry } from "../../project-asset-foundation/asset-registry/asset-registry.js";
import type { MediaBin } from "../media-bin/media-bin.js";
import type { SmartMediaCache } from "./smart-media-cache.js";
import type { BackgroundCache } from "./background-cache.js";

export type AssetLoadStatus =
  | "queued"
  | "loading"
  | "ready"
  | "failed"
  | "cancelled";

export interface AssetLoadJob {
  readonly id: string;
  readonly mediaId: string;
  readonly assetId?: string;
  readonly status: AssetLoadStatus;
  readonly createdAt: Date;
  readonly completedAt?: Date;
  readonly error?: string;
  readonly metadata?: Readonly<Record<string, string | number | boolean>>;
}

/**
 * Background asset loader — async queue for bin/media metadata warm-up.
 */
export interface BackgroundAssetLoader {
  enqueue(mediaId: string): AssetLoadJob;
  enqueueMany(mediaIds: readonly string[]): readonly AssetLoadJob[];
  /** Process up to N queued jobs (logical async tick). */
  tick(maxJobs?: number): readonly AssetLoadJob[];
  get(jobId: string): AssetLoadJob | undefined;
  list(status?: AssetLoadStatus): readonly AssetLoadJob[];
  pendingCount(): number;
  cancel(jobId: string): boolean;
  clear(): void;
}

export function createBackgroundAssetLoader(deps: {
  events: EventBus;
  sessionId: () => string;
  projectId: () => string;
  media: MediaRegistry;
  assets: AssetRegistry;
  mediaBin: MediaBin;
  smartCache: SmartMediaCache;
  backgroundCache?: BackgroundCache;
}): BackgroundAssetLoader {
  const {
    events,
    sessionId,
    projectId,
    media,
    assets,
    mediaBin,
    smartCache,
    backgroundCache,
  } = deps;

  const jobs = new Map<string, AssetLoadJob>();
  const queue: string[] = [];
  let seq = 0;

  function update(job: AssetLoadJob): AssetLoadJob {
    jobs.set(job.id, job);
    return job;
  }

  function loadOne(jobId: string): AssetLoadJob {
    const current = jobs.get(jobId);
    if (!current || current.status !== "queued") {
      return current!;
    }
    let job = update(
      Object.freeze({
        ...current,
        status: "loading" as const,
      }),
    );
    try {
      const mediaItem = media.get(job.mediaId);
      if (!mediaItem) {
        throw new Error(`Media not found: ${job.mediaId}`);
      }
      const asset = assets.get(mediaItem.assetId);
      const durationMs = mediaItem.descriptor.durationMs ?? 0;
      const metadata = Object.freeze({
        name: asset?.name ?? mediaItem.id,
        kind: mediaItem.kind,
        uri: mediaItem.descriptor.uri,
        durationMs,
        hasAsset: Boolean(asset),
      });
      smartCache.set({
        key: `meta:${job.mediaId}`,
        mediaId: job.mediaId,
        kind: "metadata",
        bytes: 256,
        value: metadata,
      });
      if (durationMs > 0 && backgroundCache) {
        backgroundCache.enqueueWaveform(job.mediaId, durationMs);
      }
      mediaBin.refresh(projectId());
      job = update(
        Object.freeze({
          ...job,
          status: "ready" as const,
          completedAt: new Date(),
          ...(asset ? { assetId: asset.id } : { assetId: mediaItem.assetId }),
          metadata,
        }),
      );
    } catch (err) {
      job = update(
        Object.freeze({
          ...job,
          status: "failed" as const,
          completedAt: new Date(),
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    }
    events.publish("video-editing.asset.load", {
      sessionId: sessionId(),
      jobId: job.id,
      mediaId: job.mediaId,
      status: job.status,
    });
    return job;
  }

  return {
    enqueue(mediaId) {
      const existing = [...jobs.values()].find(
        (j) =>
          j.mediaId === mediaId &&
          (j.status === "queued" || j.status === "loading"),
      );
      if (existing) {
        return existing;
      }
      const id = `asset-load-${++seq}`;
      const job: AssetLoadJob = Object.freeze({
        id,
        mediaId,
        status: "queued",
        createdAt: new Date(),
      });
      jobs.set(id, job);
      queue.push(id);
      return job;
    },

    enqueueMany(mediaIds) {
      return Object.freeze(mediaIds.map((id) => this.enqueue(id)));
    },

    tick(maxJobs = 8) {
      const done: AssetLoadJob[] = [];
      let n = 0;
      while (n < maxJobs && queue.length > 0) {
        const id = queue.shift()!;
        const job = jobs.get(id);
        if (!job || job.status !== "queued") {
          continue;
        }
        done.push(loadOne(id));
        n += 1;
      }
      return Object.freeze(done);
    },

    get(jobId) {
      return jobs.get(jobId);
    },

    list(status) {
      const all = [...jobs.values()];
      return Object.freeze(
        status ? all.filter((j) => j.status === status) : all,
      );
    },

    pendingCount() {
      return queue.length;
    },

    cancel(jobId) {
      const job = jobs.get(jobId);
      if (!job || (job.status !== "queued" && job.status !== "loading")) {
        return false;
      }
      const idx = queue.indexOf(jobId);
      if (idx >= 0) {
        queue.splice(idx, 1);
      }
      update(
        Object.freeze({
          ...job,
          status: "cancelled",
          completedAt: new Date(),
        }),
      );
      return true;
    },

    clear() {
      jobs.clear();
      queue.length = 0;
    },
  };
}
