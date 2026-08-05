import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MediaRegistry } from "../media-registry/media-registry.js";
import type { MediaArtifactRef } from "../types.js";

export interface PreviewGeneratorJob {
  readonly mediaId: string;
  readonly maxDurationMs?: number;
  readonly resolutionProfileId?: string;
}

/**
 * Pluggable preview generator — produces logical artifact refs only.
 */
export interface PreviewGeneratorImpl {
  generate(
    job: PreviewGeneratorJob,
  ): MediaArtifactRef | Promise<MediaArtifactRef>;
}

export interface PreviewGenerator {
  generate(job: PreviewGeneratorJob): Promise<MediaArtifactRef>;
  get(mediaId: string): MediaArtifactRef | undefined;
  list(): readonly MediaArtifactRef[];
  setImpl(impl: PreviewGeneratorImpl): void;
  clear(): void;
}

export interface PreviewGeneratorDeps {
  mediaRegistry: MediaRegistry;
  events: EventBus;
  impl?: PreviewGeneratorImpl;
}

export function createStubPreviewGenerator(): PreviewGeneratorImpl {
  let seq = 0;
  return {
    generate(job) {
      const id = `preview_${++seq}`;
      const max = job.maxDurationMs ?? 30_000;
      const profile = job.resolutionProfileId ?? "res-720p";
      return Object.freeze({
        id,
        mediaId: job.mediaId,
        kind: "preview" as const,
        uri: `artifact://preview/${job.mediaId}/${id}?max=${max}&profile=${profile}`,
        createdAt: new Date(),
        meta: Object.freeze({
          maxDurationMs: String(max),
          resolutionProfileId: profile,
        }),
      });
    },
  };
}

/**
 * Preview Generator — job-based logical artifact refs (no real encoding).
 */
export function createPreviewGenerator(
  deps: PreviewGeneratorDeps,
): PreviewGenerator {
  const { mediaRegistry, events } = deps;
  let impl = deps.impl ?? createStubPreviewGenerator();
  const artifacts = new Map<string, MediaArtifactRef>();

  return {
    async generate(job) {
      if (!mediaRegistry.has(job.mediaId)) {
        throw new Error(`Media not found: ${job.mediaId}`);
      }
      const artifact = Object.freeze({ ...(await impl.generate(job)) });
      artifacts.set(job.mediaId, artifact);
      events.publish("media.preview.generated", {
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
