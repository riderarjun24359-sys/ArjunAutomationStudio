/**
 * Media Engine Foundation public API (Sprint 14).
 */

export {
  createMediaEngine,
  type MediaEngine,
  type MediaEngineOptions,
} from "./media-engine.js";

export {
  MEDIA_ENGINE_VERSION,
  MEDIA_SERVICE_IDS,
  type CodecRecord,
  type DiagnosticFinding,
  type DiagnosticReport,
  type ExtractedMediaMetadata,
  type FormatRecord,
  type MediaArtifactRef,
  type MediaDescriptor,
  type MediaEngineLifecycle,
  type MediaJob,
  type MediaJobKind,
  type MediaJobStatus,
  type MediaKind,
  type MediaPipelineStage,
  type MediaRecord,
  type PipelineDefinition,
  type PipelineRun,
  type ProxyLink,
  type ResolutionProfile,
  type TimelineClip,
  type TimelineMarker,
  type TimelineRecord,
  type TimelineTrack,
  type ValidationIssue,
  type ValidationResult,
} from "./types.js";

export {
  createMediaRegistry,
  type MediaRegistry,
  type MediaRegistryDeps,
  type RegisterMediaInput,
  type UpdateMediaInput,
} from "./media-registry/media-registry.js";

export {
  createMediaPipelineManager,
  DEFAULT_PIPELINE_STAGES,
  type DefinePipelineInput,
  type MediaPipelineManager,
  type MediaPipelineManagerDeps,
} from "./media-pipeline-manager/media-pipeline-manager.js";

export {
  createMediaMetadataExtraction,
  createStubMediaMetadataExtractor,
  type MediaMetadataExtraction,
  type MediaMetadataExtractionDeps,
  type MediaMetadataExtractor,
} from "./media-metadata-extraction/media-metadata-extraction.js";

export {
  createStubThumbnailGenerator,
  createThumbnailGenerator,
  type ThumbnailGenerator,
  type ThumbnailGeneratorDeps,
  type ThumbnailGeneratorImpl,
  type ThumbnailGeneratorJob,
} from "./thumbnail-generator/thumbnail-generator.js";

export {
  createPreviewGenerator,
  createStubPreviewGenerator,
  type PreviewGenerator,
  type PreviewGeneratorDeps,
  type PreviewGeneratorImpl,
  type PreviewGeneratorJob,
} from "./preview-generator/preview-generator.js";

export {
  createMediaValidation,
  type MediaValidation,
  type MediaValidationDeps,
  type MediaValidationOptions,
} from "./media-validation/media-validation.js";

export {
  createMediaHealthMonitor,
  type MediaHealthMonitor,
  type MediaHealthMonitorDeps,
} from "./media-health-monitor/media-health-monitor.js";

export {
  createFormatRegistry,
  type FormatRegistry,
  type RegisterFormatInput,
} from "./format-registry/format-registry.js";

export {
  createCodecRegistry,
  type CodecRegistry,
  type RegisterCodecInput,
} from "./codec-registry/codec-registry.js";

export {
  createResolutionManager,
  type RegisterResolutionInput,
  type ResolutionManager,
} from "./resolution-manager/resolution-manager.js";

export {
  createTimelineDataModel,
  type CreateClipInput,
  type CreateMarkerInput,
  type CreateTimelineInput,
  type CreateTrackInput,
  type TimelineDataModel,
  type TimelineDataModelDeps,
  type TimelineDocumentSnapshot,
  type UpdateClipInput,
  type UpdateTimelineInput,
  type UpdateTrackInput,
} from "./timeline-data-model/timeline-data-model.js";

export {
  createProxyMediaManager,
  type ProxyMediaManager,
  type ProxyMediaManagerDeps,
  type RegisterProxyInput,
} from "./proxy-media-manager/proxy-media-manager.js";

export {
  createBackgroundProcessingQueue,
  type BackgroundProcessingQueue,
  type BackgroundProcessingQueueDeps,
  type EnqueueMediaJobInput,
  type MediaJobHandler,
} from "./background-processing-queue/background-processing-queue.js";

export {
  createProcessingStatusMonitor,
  type ProcessingSnapshot,
  type ProcessingStatusMonitor,
  type ProcessingStatusMonitorDeps,
} from "./processing-status-monitor/processing-status-monitor.js";

export {
  createMediaDiagnostics,
  type MediaDiagnostics,
  type MediaDiagnosticsDeps,
} from "./media-diagnostics/media-diagnostics.js";
