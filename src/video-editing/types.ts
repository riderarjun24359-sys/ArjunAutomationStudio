/**
 * Shared Video Editing Workspace V1 types (Sprint 18).
 * Headless professional editing engine — no React UI, no VFX/AI/marketplace.
 */

export type VideoEditingLifecycle = "created" | "booted" | "shutdown";

export const VIDEO_EDITING_VERSION = "0.1.0";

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
} as const;

export interface TrackFlags {
  readonly locked: boolean;
  readonly muted: boolean;
  readonly solo: boolean;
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
}

export interface PreviewState {
  readonly timeMs: number;
  readonly frameIndex: number;
  readonly frameRate: number;
  readonly sourceClipId?: string;
  readonly mediaId?: string;
  /** Stub renderer token — no real decode */
  readonly stubFrameUri: string;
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
