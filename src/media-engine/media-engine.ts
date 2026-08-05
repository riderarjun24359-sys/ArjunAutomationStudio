import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import { createStudioKernel } from "../kernel/studio-kernel.js";
import type { ProjectAssetFoundation } from "../project-asset-foundation/foundation.js";
import {
  createBackgroundProcessingQueue,
  type BackgroundProcessingQueue,
} from "./background-processing-queue/background-processing-queue.js";
import {
  createCodecRegistry,
  type CodecRegistry,
} from "./codec-registry/codec-registry.js";
import {
  createFormatRegistry,
  type FormatRegistry,
} from "./format-registry/format-registry.js";
import {
  createMediaDiagnostics,
  type MediaDiagnostics,
} from "./media-diagnostics/media-diagnostics.js";
import {
  createMediaHealthMonitor,
  type MediaHealthMonitor,
} from "./media-health-monitor/media-health-monitor.js";
import {
  createMediaMetadataExtraction,
  type MediaMetadataExtraction,
} from "./media-metadata-extraction/media-metadata-extraction.js";
import {
  createMediaPipelineManager,
  type MediaPipelineManager,
} from "./media-pipeline-manager/media-pipeline-manager.js";
import {
  createMediaRegistry,
  type MediaRegistry,
} from "./media-registry/media-registry.js";
import {
  createMediaValidation,
  type MediaValidation,
} from "./media-validation/media-validation.js";
import {
  createPreviewGenerator,
  type PreviewGenerator,
} from "./preview-generator/preview-generator.js";
import {
  createProcessingStatusMonitor,
  type ProcessingStatusMonitor,
} from "./processing-status-monitor/processing-status-monitor.js";
import {
  createProxyMediaManager,
  type ProxyMediaManager,
} from "./proxy-media-manager/proxy-media-manager.js";
import {
  createResolutionManager,
  type ResolutionManager,
} from "./resolution-manager/resolution-manager.js";
import {
  createThumbnailGenerator,
  type ThumbnailGenerator,
} from "./thumbnail-generator/thumbnail-generator.js";
import {
  createTimelineDataModel,
  type TimelineDataModel,
} from "./timeline-data-model/timeline-data-model.js";
import {
  MEDIA_ENGINE_VERSION,
  MEDIA_SERVICE_IDS,
  type MediaEngineLifecycle,
} from "./types.js";

export interface MediaEngineOptions {
  readonly kernel?: StudioKernel;
  /** When provided, media records validate asset IDs against the foundation */
  readonly foundation?: ProjectAssetFoundation;
  readonly seedDefaults?: boolean;
}

export interface MediaEngine {
  readonly version: string;
  readonly lifecycle: MediaEngineLifecycle;
  readonly kernel: StudioKernel;
  readonly formats: FormatRegistry;
  readonly codecs: CodecRegistry;
  readonly resolutions: ResolutionManager;
  readonly media: MediaRegistry;
  readonly validation: MediaValidation;
  readonly metadata: MediaMetadataExtraction;
  readonly thumbnails: ThumbnailGenerator;
  readonly previews: PreviewGenerator;
  readonly proxies: ProxyMediaManager;
  readonly queue: BackgroundProcessingQueue;
  readonly pipeline: MediaPipelineManager;
  readonly status: ProcessingStatusMonitor;
  readonly diagnostics: MediaDiagnostics;
  readonly timeline: TimelineDataModel;
  readonly healthMonitor: MediaHealthMonitor;
  boot(): void;
  shutdown(reason?: string): void;
}

/**
 * Media Engine Foundation — composition root for Sprint 14 modules.
 */
export function createMediaEngine(
  options: MediaEngineOptions = {},
): MediaEngine {
  const seedDefaults = options.seedDefaults !== false;
  const ownsKernel =
    options.kernel === undefined && options.foundation === undefined;
  const kernel =
    options.foundation?.kernel ?? options.kernel ?? createStudioKernel();
  const foundation = options.foundation;
  const events: EventBus = kernel.events;

  const formats = createFormatRegistry();
  const codecs = createCodecRegistry();
  const resolutions = createResolutionManager();

  const media = createMediaRegistry({
    events,
    ...(foundation !== undefined
      ? { assetExists: (assetId: string) => foundation.assets.has(assetId) }
      : {}),
  });

  const validation = createMediaValidation({
    mediaRegistry: media,
    formats,
    codecs,
    resolutions,
  });

  const metadata = createMediaMetadataExtraction({
    mediaRegistry: media,
    events,
  });
  const thumbnails = createThumbnailGenerator({
    mediaRegistry: media,
    events,
  });
  const previews = createPreviewGenerator({
    mediaRegistry: media,
    events,
  });
  const proxies = createProxyMediaManager({
    mediaRegistry: media,
    events,
  });
  const queue = createBackgroundProcessingQueue({ events });

  const pipeline = createMediaPipelineManager({
    events,
    mediaRegistry: media,
    queue,
    validation,
    metadata,
    thumbnails,
    previews,
    proxies,
  });

  const status = createProcessingStatusMonitor({
    events,
    queue,
    pipeline,
  });

  const diagnostics = createMediaDiagnostics({
    mediaRegistry: media,
    validation,
    queue,
    pipeline,
    proxies,
    status,
  });

  const timeline = createTimelineDataModel({
    events,
    mediaRegistry: media,
  });

  let lifecycle: MediaEngineLifecycle = "created";

  const healthMonitor = createMediaHealthMonitor({
    kernelHealth: kernel.health,
    lifecycle: () => lifecycle,
    mediaRegistry: media,
    formats,
    queue,
  });

  const engine: MediaEngine = {
    version: MEDIA_ENGINE_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    formats,
    codecs,
    resolutions,
    media,
    validation,
    metadata,
    thumbnails,
    previews,
    proxies,
    queue,
    pipeline,
    status,
    diagnostics,
    timeline,
    healthMonitor,

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Media Engine already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error(
          "Media Engine has been shut down; create a new instance",
        );
      }

      if (kernel.lifecycle === "created") {
        kernel.boot();
      } else if (kernel.lifecycle === "shutdown") {
        throw new Error("Cannot boot media engine against a shut-down kernel");
      }

      if (foundation && foundation.lifecycle === "created") {
        foundation.boot();
      }

      if (seedDefaults) {
        formats.seedDefaults();
        codecs.seedDefaults();
        resolutions.seedDefaults();
        if (!pipeline.getDefinition("default-ingest")) {
          pipeline.define({
            id: "default-ingest",
            name: "Default ingest pipeline",
          });
        }
        seedMediaEngineDefaults(kernel);
      }

      registerServices(kernel, engine);
      healthMonitor.registerProbes();
      status.start();

      lifecycle = "booted";
      events.publish("media-engine.booted", {
        version: MEDIA_ENGINE_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Media Engine is not booted");
      }
      events.publish(
        "media-engine.shutdown",
        reason ? { reason } : {},
      );
      status.stop();
      queue.stop();
      queue.clear();
      pipeline.clear();
      media.clear();
      metadata.clear();
      thumbnails.clear();
      previews.clear();
      proxies.clear();
      diagnostics.clear();
      timeline.clear();
      formats.clear();
      codecs.clear();
      resolutions.clear();
      lifecycle = "shutdown";
      if (ownsKernel && kernel.lifecycle === "booted") {
        kernel.shutdown(reason);
      }
    },
  };

  return engine;
}

function registerServices(kernel: StudioKernel, engine: MediaEngine): void {
  const registrations: Array<[string, () => unknown]> = [
    [MEDIA_SERVICE_IDS.engine, () => engine],
    [MEDIA_SERVICE_IDS.mediaRegistry, () => engine.media],
    [MEDIA_SERVICE_IDS.pipeline, () => engine.pipeline],
    [MEDIA_SERVICE_IDS.metadata, () => engine.metadata],
    [MEDIA_SERVICE_IDS.thumbnails, () => engine.thumbnails],
    [MEDIA_SERVICE_IDS.previews, () => engine.previews],
    [MEDIA_SERVICE_IDS.validation, () => engine.validation],
    [MEDIA_SERVICE_IDS.formats, () => engine.formats],
    [MEDIA_SERVICE_IDS.codecs, () => engine.codecs],
    [MEDIA_SERVICE_IDS.resolutions, () => engine.resolutions],
    [MEDIA_SERVICE_IDS.timeline, () => engine.timeline],
    [MEDIA_SERVICE_IDS.proxies, () => engine.proxies],
    [MEDIA_SERVICE_IDS.queue, () => engine.queue],
    [MEDIA_SERVICE_IDS.status, () => engine.status],
    [MEDIA_SERVICE_IDS.diagnostics, () => engine.diagnostics],
    [MEDIA_SERVICE_IDS.health, () => engine.healthMonitor],
  ];

  for (const [id, factory] of registrations) {
    if (!kernel.services.has(id)) {
      kernel.services.register({ id, factory, singleton: true });
      kernel.events.publish("service.registered", { serviceId: id });
    }
  }
}

function seedMediaEngineDefaults(kernel: StudioKernel): void {
  if (!kernel.featureFlags.has("media-engine.foundation")) {
    kernel.featureFlags.define({
      key: "media-engine.foundation",
      description: "Media Engine Foundation (Sprint 14) enabled",
      defaultEnabled: true,
    });
  }
}
