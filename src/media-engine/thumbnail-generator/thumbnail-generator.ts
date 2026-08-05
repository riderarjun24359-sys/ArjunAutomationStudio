import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MediaRegistry } from "../media-registry/media-registry.js";
import type { MediaArtifactRef } from "../types.js";

export interface ThumbnailGeneratorJob {
  readonly mediaId: string;
  readonly atMs?: number;
  readonly width?: number;
  readonly height?: number;
}

/**
 * Pluggable thumbnail generator — produces logical artifact refs only.
 */
export interface ThumbnailGeneratorImpl {
  generate(
    job: ThumbnailGeneratorJob,
  ): MediaArtifactRef | Promise<MediaArtifactRef>;
}

export interface ThumbnailGenerator {
  generate(job: ThumbnailGeneratorJob): Promise<MediaArtifactRef>;
  get(mediaId: string): MediaArtifactRef | undefined;
  list(): readonly MediaArtifactRef[];
  setImpl(impl: ThumbnailGeneratorImpl): void;
  clear(): void;
}

export interface ThumbnailGeneratorDeps {
  mediaRegistry: MediaRegistry;
  events: EventBus;
  impl?: ThumbnailGeneratorImpl;
}

export function createStubThumbnailGenerator(): ThumbnailGeneratorImpl {
  let seq = 0;
  return {
    generate(job) {
      const id = `thumb_${++seq}`;
      const at = job.atMs ?? 0;
      const w = job.width ?? 320;
      const h = job.height ?? 180;
      return Object.freeze({
        id,
        mediaId: job.mediaId,
        kind: "thumbnail" as const,
        uri: `artifact://thumbnail/${job.mediaId}/${id}?t=${at}&w=${w}&h=${h}`,
        createdAt: new Date(),
        meta: Object.freeze({
          atMs: String(at),
          width: String(w),
          height: String(h),
        }),
      });
    },
  };
}

/**
 * Thumbnail Generator — job-based logical artifact refs (no real image encoding).
 */
export function createThumbnailGenerator(
  deps: ThumbnailGeneratorDeps,
): ThumbnailGenerator {
  const { mediaRegistry, events } = deps;
  let impl = deps.impl ?? createStubThumbnailGenerator();
  const artifacts = new Map<string, MediaArtifactRef>();

  return {
    async generate(job) {
      if (!mediaRegistry.has(job.mediaId)) {
        throw new Error(`Media not found: ${job.mediaId}`);
      }
      const artifact = Object.freeze({ ...(await impl.generate(job)) });
      artifacts.set(job.mediaId, artifact);
      events.publish("media.thumbnail.generated", {
        mediaId: job.mediaId,
        artifactId: artifact.id,
        uri: artifact.uri,
      });
      return artifact;
    },

    get(mediaId) {
      return artifacts.get(mediaId);
    },

    list() {
      return Object.freeze([...artifacts.values()]);
    },

    setImpl(next) {
      impl = next;
    },

    clear() {
      artifacts.clear();
    },
  };
}
