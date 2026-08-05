/**
 * Shared Audio Editing Workspace types (Release 0.2).
 * Headless professional audio workspace — no React UI, no native DSP libraries.
 */

export type AudioEditingLifecycle = "created" | "booted" | "shutdown";

/** Professional Audio Workspace release version */
export const AUDIO_EDITING_VERSION = "0.2.0";

export const AUDIO_EDITING_RELEASE_FLAG = "audio-editing.release.0.2" as const;

export const AUDIO_EDITING_SERVICE_IDS = {
  workspace: "audio-editing.workspace",
  audioTimeline: "audio-editing.audio-timeline",
  multiTrack: "audio-editing.multi-track",
  recordingEngine: "audio-editing.recording-engine",
  clipManager: "audio-editing.clip-manager",
  trim: "audio-editing.trim-tool",
  split: "audio-editing.split-tool",
  fades: "audio-editing.fades",
  clipGain: "audio-editing.clip-gain",
  silenceDetection: "audio-editing.silence-detection",
  mixer: "audio-editing.mixer",
  volumeAutomation: "audio-editing.volume-automation",
  panControls: "audio-editing.pan-controls",
  muteSolo: "audio-editing.mute-solo",
  masterBus: "audio-editing.master-bus",
  peakMeter: "audio-editing.peak-meter",
  loudnessMeter: "audio-editing.loudness-meter",
  effects: "audio-editing.effects",
  versionHistory: "audio-editing.version-history",
  undoRedo: "audio-editing.undo-redo",
  autosave: "audio-editing.autosave",
  recovery: "audio-editing.recovery",
  exportPresets: "audio-editing.export-presets",
  keyboard: "audio-editing.keyboard",
  a11y: "audio-editing.a11y",
  verification: "audio-editing.verification",
} as const;

export const AUDIO_EDITING_PANEL_IDS = {
  mediaBin: "panel.audio-media-bin",
  timeline: "panel.audio-timeline",
  mixer: "panel.audio-mixer",
  effects: "panel.audio-effects",
  inspector: "panel.audio-inspector",
} as const;

export const AUDIO_EDITING_COMMAND_IDS = {
  trim: "audio-editing.trim",
  split: "audio-editing.split",
  fadeIn: "audio-editing.fade-in",
  fadeOut: "audio-editing.fade-out",
  crossfade: "audio-editing.crossfade",
  clipGain: "audio-editing.clip-gain",
  detectSilence: "audio-editing.detect-silence",
  undo: "audio-editing.undo",
  redo: "audio-editing.redo",
  mute: "audio-editing.mute",
  solo: "audio-editing.solo",
  recordStart: "audio-editing.record-start",
  recordStop: "audio-editing.record-stop",
  autosaveNow: "audio-editing.autosave-now",
  exportPreset: "audio-editing.export-preset",
  normalize: "audio-editing.normalize",
  restoreSession: "audio-editing.restore-session",
} as const;

export interface AudioTrackFlags {
  readonly locked: boolean;
  readonly muted: boolean;
  readonly solo: boolean;
  readonly armed: boolean;
}

export interface AudioSelection {
  readonly clipIds: readonly string[];
  readonly trackIds: readonly string[];
}

export interface AudioClipEnvelope {
  readonly gainDb: number;
  readonly fadeInMs: number;
  readonly fadeOutMs: number;
  readonly pan: number;
  readonly muted: boolean;
}

export interface AutomationBreakpoint {
  readonly id: string;
  readonly timeMs: number;
  readonly value: number;
}

export interface SilenceRegion {
  readonly startMs: number;
  readonly endMs: number;
  readonly peakMax: number;
}

export interface PeakMeterReading {
  readonly trackId: string;
  readonly peakLinear: number;
  readonly peakDb: number;
  readonly clipped: boolean;
  readonly atMs: number;
}

/**
 * Loudness estimate (beta) — LUFS-like from stub samples, not a true ITU-R BS.1770 meter.
 */
export interface LoudnessReading {
  readonly integratedLufsEstimate: number;
  readonly shortTermLufsEstimate: number;
  readonly truePeakDbEstimate: number;
  readonly beta: true;
  readonly atMs: number;
}

export interface ExportPreset {
  readonly id: string;
  readonly name: string;
  readonly format: "wav" | "mp3" | "aac";
  readonly sampleRateHz: number;
  readonly bitDepth?: number;
  readonly bitrateKbps?: number;
  readonly channels: 1 | 2;
}

export interface AutosaveRecord {
  readonly revision: number;
  readonly timelineId: string;
  readonly sessionId: string;
  readonly savedAt: Date;
  readonly versionId?: string;
  readonly note?: string;
}

export interface RecoverySnapshot {
  readonly id: string;
  readonly kind: "session" | "backup" | "crash";
  readonly sessionId: string;
  readonly projectId: string;
  readonly timelineId: string;
  readonly createdAt: Date;
  readonly note?: string;
}

export interface VerificationFinding {
  readonly id: string;
  readonly severity: "info" | "warn" | "error";
  readonly message: string;
}

export interface VerificationReport {
  readonly ok: boolean;
  readonly findings: readonly VerificationFinding[];
  readonly checkedAt: Date;
}

export interface WaveformPeaks {
  readonly mediaId: string;
  readonly peaks: readonly number[];
  readonly samplesPerPeak: number;
  readonly durationMs: number;
}
