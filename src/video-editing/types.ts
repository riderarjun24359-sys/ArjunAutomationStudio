/**
 * Shared Video Editing Workspace types (Sprint 18 + Sprint 19 V2 + Release 0.1).
 * Headless professional editing engine — no React UI, no VFX/AI/marketplace.
 */

export type VideoEditingLifecycle = "created" | "booted" | "shutdown";

/** Professional Video Workspace beta release version */
export const VIDEO_EDITING_VERSION = "0.1.0";

export const VIDEO_EDITING_RELEASE_FLAG = "video-editing.release.0.1" as const;

export const VIDEO_EDITING_SERVICE_IDS = {
  workspace: "video-editing.workspace",
  timelineWorkspace: "video-editing.timeline-workspace",
  trackManager: "video-editing.track-manager",
  clipManager: "video-editing.clip-manager",
  playhead: "video-editing.playhead",
  zoom: "video-editing.zoom-navigation",
  trim: "video-editing.trim-tool",
  split: "video-editing.split-tool",
  ripple: "video-editing.ripple-delete",
  preview: "video-editing.preview-panel",
  inspector: "video-editing.inspector-panel",
  mediaBin: "video-editing.media-bin",
  undoRedo: "video-editing.undo-redo",
  autosave: "video-editing.autosave",
  verification: "video-editing.verification",
  snapping: "video-editing.snapping",
  markers: "video-editing.markers",
  ruler: "video-editing.ruler",
  minimap: "video-editing.minimap",
  slip: "video-editing.slip-edit",
  slide: "video-editing.slide-edit",
  roll: "video-editing.roll-edit",
  clipLinking: "video-editing.clip-linking",
  nestedSequences: "video-editing.nested-sequences",
  trackFolders: "video-editing.track-folders",
  waveforms: "video-editing.waveforms",
  audioMeters: "video-editing.audio-meters",
  audioControls: "video-editing.audio-controls",
  recovery: "video-editing.recovery",
  timelineOptimizer: "video-editing.timeline-optimizer",
  proxyWorkflow: "video-editing.proxy-workflow",
  backgroundCache: "video-editing.background-cache",
  memory: "video-editing.memory",
  keyboardEditing: "video-editing.keyboard-editing",
  // Release 0.1
  smartMediaCache: "video-editing.smart-media-cache",
  assetLoader: "video-editing.asset-loader",
  errorBoundary: "video-editing.error-boundary",
  sessionRestore: "video-editing.session-restore",
  logger: "video-editing.logger",
  crashReporter: "video-editing.crash-reporter",
  diagnostics: "video-editing.diagnostics",
  feedback: "video-editing.feedback",
  uxConsistency: "video-editing.ux-consistency",
  crossPlatform: "video-editing.cross-platform",
  a11yPolish: "video-editing.a11y-polish",
  betaReadiness: "video-editing.beta-readiness",
} as const;

export const VIDEO_EDITING_PANEL_IDS = {
  mediaBin: "panel.media-bin",
  preview: "panel.preview",
  timeline: "panel.timeline",
  inspector: "panel.inspector",
} as const;

export const VIDEO_EDITING_COMMAND_IDS = {
  trim: "video-editing.trim",
  split: "video-editing.split",
  rippleDelete: "video-editing.ripple-delete",
  undo: "video-editing.undo",
  redo: "video-editing.redo",
  playPause: "video-editing.play-pause",
  autosaveNow: "video-editing.autosave-now",
  // Sprint 19
  slip: "video-editing.slip",
  slide: "video-editing.slide",
  roll: "video-editing.roll",
  linkClips: "video-editing.link-clips",
  unlinkClips: "video-editing.unlink-clips",
  addMarker: "video-editing.add-marker",
  toggleSnap: "video-editing.toggle-snap",
  stepFrameForward: "video-editing.step-frame-forward",
  stepFrameBackward: "video-editing.step-frame-backward",
  toggleLoop: "video-editing.toggle-loop",
  toggleFullscreen: "video-editing.toggle-fullscreen",
  toggleMute: "video-editing.toggle-mute",
  toggleSolo: "video-editing.toggle-solo",
  crashCheckpoint: "video-editing.crash-checkpoint",
  restoreSession: "video-editing.restore-session",
  // Release 0.1
  submitFeedback: "video-editing.submit-feedback",
  runDiagnostics: "video-editing.run-diagnostics",
} as const;

export interface TrackFlags {
  readonly locked: boolean;
  readonly muted: boolean;
  readonly solo: boolean;
  /** Sprint 19 — hide track from timeline view (clips remain) */
  readonly hidden: boolean;
}

export interface EditingSelection {
  readonly clipIds: readonly string[];
  readonly trackIds: readonly string[];
}

export interface ZoomViewState {
  /** Horizontal zoom: pixels representing one second of timeline */
  readonly pixelsPerSecond: number;
  readonly viewStartMs: number;
  readonly viewEndMs: number;
}

export interface PlayheadState {
  readonly timeMs: number;
  readonly playing: boolean;
  readonly rate: number;
  /** Sprint 19 — loop region playback */
  readonly loopEnabled: boolean;
  readonly loopInMs: number;
  readonly loopOutMs: number;
}

export interface PreviewState {
  readonly timeMs: number;
  readonly frameIndex: number;
  readonly frameRate: number;
  readonly sourceClipId?: string;
  readonly mediaId?: string;
  /** Stub renderer token — no real decode */
  readonly stubFrameUri: string;
  /** Sprint 19 */
  readonly fullscreen: boolean;
  readonly loopEnabled: boolean;
  readonly playbackRate: number;
  readonly proxyMediaId?: string;
  readonly usingProxy: boolean;
}

export interface InspectorState {
  readonly selectionKind: "none" | "clip" | "track" | "mixed";
  readonly clipId?: string;
  readonly trackId?: string;
  readonly properties: Readonly<Record<string, string | number | boolean>>;
}

export interface MediaBinItem {
  readonly mediaId: string;
  readonly assetId: string;
  readonly name: string;
  readonly kind: string;
  readonly durationMs?: number;
  readonly uri: string;
}

export interface AutosaveRecord {
  readonly revision: number;
  readonly timelineId: string;
  readonly sessionId: string;
  readonly savedAt: Date;
  readonly versionId?: string;
  readonly note?: string;
}

export interface VerificationFinding {
  readonly id: string;
  readonly ok: boolean;
  readonly message: string;
}

export interface VerificationReport {
  readonly ok: boolean;
  readonly findings: readonly VerificationFinding[];
  readonly checkedAt: Date;
}

/** Sprint 19 — track organizational folder */
export interface TrackFolder {
  readonly id: string;
  readonly name: string;
  readonly trackIds: readonly string[];
  readonly collapsed: boolean;
  readonly color?: string;
}

/** Sprint 19 — logical waveform peaks (stub DSP) */
export interface WaveformPeaks {
  readonly mediaId: string;
  readonly sampleRateHz: number;
  readonly peaksPerSecond: number;
  readonly peaks: readonly number[];
  readonly generatedAt: Date;
}

/** Sprint 19 — per-clip / per-track audio envelope */
export interface AudioEnvelope {
  readonly volumeDb: number;
  readonly fadeInMs: number;
  readonly fadeOutMs: number;
  readonly muted: boolean;
}

/** Sprint 19 — recovery snapshot */
export interface RecoverySnapshot {
  readonly id: string;
  readonly kind: "crash" | "backup" | "session";
  readonly sessionId: string;
  readonly projectId: string;
  readonly timelineId: string;
  readonly createdAt: Date;
  readonly note?: string;
}

/** Sprint 19 — timeline minimap overview */
export interface MinimapState {
  readonly durationMs: number;
  readonly viewStartMs: number;
  readonly viewEndMs: number;
  readonly playheadMs: number;
  readonly clipSpans: readonly {
    readonly clipId: string;
    readonly trackId: string;
    readonly startMs: number;
    readonly endMs: number;
  }[];
}

/** Sprint 19 — ruler tick */
export interface RulerTick {
  readonly timeMs: number;
  readonly major: boolean;
  readonly label: string;
}
