/**
 * Shared Media Engine Foundation types (Sprint 14).
 * Headless / in-memory only — pluggable stubs, no native codecs.
 */

export type MediaEngineLifecycle = "created" | "booted" | "shutdown";

export type MediaKind = "video" | "audio" | "image" | "unknown";

export type MediaJobStatus =
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

export type MediaPipelineStage =
  | "validate"
  | "metadata"
  | "thumbnail"
  | "preview"
  | "proxy";

export type MediaJobKind =
  | "pipeline"
  | "validate"
  | "metadata"
  | "thumbnail"
  | "preview"
  | "proxy"
  | "custom";

export const MEDIA_ENGINE_VERSION = "0.1.0";

export const MEDIA_SERVICE_IDS = {
  engine: "media-engine.engine",
  mediaRegistry: "media-engine.media-registry",
  pipeline: "media-engine.pipeline",
  metadata: "media-engine.metadata",
  thumbnails: "media-engine.thumbnails",
  previews: "media-engine.previews",
  validation: "media-engine.validation",
  formats: "media-engine.formats",
  codecs: "media-engine.codecs",
  resolutions: "media-engine.resolutions",
  timeline: "media-engine.timeline",
  proxies: "media-engine.proxies",
  queue: "media-engine.queue",
  status: "media-engine.status",
  diagnostics: "media-engine.diagnostics",
  health: "media-engine.health",
} as const;

export interface MediaDescriptor {
  readonly uri: string;
  readonly containerHint?: string;
  readonly codecHint?: string;
  readonly width?: number;
  readonly height?: number;
  readonly durationMs?: number;
  readonly frameRate?: number;
  readonly sampleRate?: number;
  readonly channels?: number;
  readonly byteSize?: number;
}

export interface MediaRecord {
  readonly id: string;
  readonly assetId: string;
  readonly kind: MediaKind;
  readonly formatId?: string;
  readonly codecId?: string;
  readonly descriptor: MediaDescriptor;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface FormatRecord {
  readonly id: string;
  readonly name: string;
  readonly extensions: readonly string[];
  readonly mediaKinds: readonly MediaKind[];
  readonly mimeTypes: readonly string[];
}

export interface CodecRecord {
  readonly id: string;
  readonly name: string;
  readonly mediaKinds: readonly MediaKind[];
  readonly containerFormatIds: readonly string[];
}

export interface ResolutionProfile {
  readonly id: string;
  readonly name: string;
  readonly width: number;
  readonly height: number;
  readonly label?: string;
}

export interface ExtractedMediaMetadata {
  readonly mediaId: string;
  readonly durationMs?: number;
  readonly width?: number;
  readonly height?: number;
  readonly frameRate?: number;
  readonly sampleRate?: number;
  readonly channels?: number;
  readonly codecId?: string;
  readonly formatId?: string;
  readonly extractedAt: Date;
  readonly source: "stub" | "descriptor" | "custom";
}

export interface MediaArtifactRef {
  readonly id: string;
  readonly mediaId: string;
  readonly kind: "thumbnail" | "preview" | "proxy" | "other";
  readonly uri: string;
  readonly createdAt: Date;
  readonly meta?: Readonly<Record<string, string>>;
}

export interface ValidationIssue {
  readonly code: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}

export interface ValidationResult {
  readonly mediaId: string;
  readonly ok: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly checkedAt: Date;
}

export interface MediaJob {
  readonly id: string;
  readonly kind: MediaJobKind;
  readonly status: MediaJobStatus;
  readonly mediaId?: string;
  readonly pipelineId?: string;
  readonly stage?: MediaPipelineStage;
  readonly error?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly startedAt?: Date;
  readonly completedAt?: Date;
  readonly payload?: Readonly<Record<string, unknown>>;
}

export interface PipelineDefinition {
  readonly id: string;
  readonly name: string;
  readonly stages: readonly MediaPipelineStage[];
}

export interface PipelineRun {
  readonly id: string;
  readonly pipelineId: string;
  readonly mediaId: string;
  readonly status: MediaJobStatus;
  readonly currentStage?: MediaPipelineStage;
  readonly completedStages: readonly MediaPipelineStage[];
  readonly jobIds: readonly string[];
  readonly error?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ProxyLink {
  readonly id: string;
  readonly sourceMediaId: string;
  readonly proxyMediaId: string;
  readonly profileId?: string;
  readonly artifactUri?: string;
  readonly createdAt: Date;
}

export interface TimelineMarker {
  readonly id: string;
  readonly timeMs: number;
  readonly label?: string;
  readonly color?: string;
}

export interface TimelineClip {
  readonly id: string;
  readonly mediaId: string;
  readonly trackId: string;
  readonly inPointMs: number;
  readonly outPointMs: number;
  readonly startMs: number;
  readonly name?: string;
}

export interface TimelineTrack {
  readonly id: string;
  readonly timelineId: string;
  readonly name: string;
  readonly kind: MediaKind | "mixed";
  readonly order: number;
}

export interface TimelineRecord {
  readonly id: string;
  readonly projectId?: string;
  readonly name: string;
  readonly durationMs: number;
  readonly frameRate: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface DiagnosticFinding {
  readonly id: string;
  readonly category:
    | "validation"
    | "stuck-job"
    | "missing-proxy"
    | "pipeline"
    | "health"
    | "other";
  readonly severity: "info" | "warning" | "error";
  readonly message: string;
  readonly mediaId?: string;
  readonly jobId?: string;
  readonly pipelineRunId?: string;
  readonly createdAt: Date;
  readonly details?: Readonly<Record<string, unknown>>;
}

export interface DiagnosticReport {
  readonly id: string;
  readonly generatedAt: Date;
  readonly findings: readonly DiagnosticFinding[];
  readonly summary: {
    readonly errors: number;
    readonly warnings: number;
    readonly infos: number;
  };
}
