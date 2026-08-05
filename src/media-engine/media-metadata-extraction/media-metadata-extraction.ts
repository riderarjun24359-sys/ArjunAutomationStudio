import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MediaRegistry } from "../media-registry/media-registry.js";
import type { ExtractedMediaMetadata, MediaRecord } from "../types.js";

/**
 * Pluggable extractor — architecture-complete stub; no native codecs.
 */
export interface MediaMetadataExtractor {
  extract(media: MediaRecord): ExtractedMediaMetadata | Promise<ExtractedMediaMetadata>;
}

export interface MediaMetadataExtraction {
  extract(mediaId: string): Promise<ExtractedMediaMetadata>;
  getCached(mediaId: string): ExtractedMediaMetadata | undefined;
  listCached(): readonly ExtractedMediaMetadata[];
  setExtractor(extractor: MediaMetadataExtractor): void;
  clear(): void;
}

export interface MediaMetadataExtractionDeps {
  mediaRegistry: MediaRegistry;
  events: EventBus;
  extractor?: MediaMetadataExtractor;
}

/**
 * Deterministic stub extractor — derives metadata from registered descriptors.
 */
export function createStubMediaMetadataExtractor(): MediaMetadataExtractor {
  return {
    extract(media) {
      return Object.freeze({
        mediaId: media.id,
        extractedAt: new Date(),
        source: "stub" as const,
        ...(media.descriptor.durationMs !== undefined
          ? { durationMs: media.descriptor.durationMs }
          : media.kind === "image"
            ? { durationMs: 0 }
            : { durationMs: 1000 }),
        ...(media.descriptor.width !== undefined
          ? { width: media.descriptor.width }
          : {}),
        ...(media.descriptor.height !== undefined
          ? { height: media.descriptor.height }
          : {}),
        ...(media.descriptor.frameRate !== undefined
          ? { frameRate: media.descriptor.frameRate }
          : media.kind === "video"
            ? { frameRate: 24 }
            : {}),
        ...(media.descriptor.sampleRate !== undefined
          ? { sampleRate: media.descriptor.sampleRate }
          : media.kind === "audio"
            ? { sampleRate: 48000 }
            : {}),
        ...(media.descriptor.channels !== undefined
          ? { channels: media.descriptor.channels }
          : media.kind === "audio"
            ? { channels: 2 }
            : {}),
        ...(media.formatId !== undefined ? { formatId: media.formatId } : {}),
        ...(media.codecId !== undefined ? { codecId: media.codecId } : {}),
      });
    },
  };
}

/**
 * Media Metadata Extraction — interface + stub extracting duration/dimensions/etc.
 */
export function createMediaMetadataExtraction(
  deps: MediaMetadataExtractionDeps,
): MediaMetadataExtraction {
  const { mediaRegistry, events } = deps;
  let extractor =
    deps.extractor ?? createStubMediaMetadataExtractor();
  const cache = new Map<string, ExtractedMediaMetadata>();

  return {
    async extract(mediaId) {
      const media = mediaRegistry.get(mediaId);
      if (!media) {
        throw new Error(`Media not found: ${mediaId}`);
      }
      const result = await extractor.extract(media);
      const frozen = Object.freeze({ ...result });
      cache.set(mediaId, frozen);
      events.publish("media.metadata.extracted", {
        mediaId,
        source: frozen.source,
      });
      return frozen;
    },

    getCached(mediaId) {
      return cache.get(mediaId);
    },

    listCached() {
      return Object.freeze([...cache.values()]);
    },

    setExtractor(next) {
      extractor = next;
    },

    clear() {
      cache.clear();
    },
  };
}
