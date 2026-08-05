/**
 * Audio Editing Workspace public API (Release 0.2 — Professional Audio Workspace).
 * Conflicting factory/type names are aliased with Audio* prefixes so package
 * `export *` does not collide with video-editing.
 */

export {
  createAudioWorkspace,
  createAudioEditingWorkspace,
  type OpenAudioSessionInput,
  type AudioWorkspace,
  type AudioWorkspaceOptions,
} from "./audio-editing-workspace.js";

export {
  AUDIO_EDITING_COMMAND_IDS,
  AUDIO_EDITING_PANEL_IDS,
  AUDIO_EDITING_RELEASE_FLAG,
  AUDIO_EDITING_SERVICE_IDS,
  AUDIO_EDITING_VERSION,
  type AudioClipEnvelope,
  type AudioEditingLifecycle,
  type AudioSelection,
  type AudioTrackFlags,
  type AutomationBreakpoint,
  type AutosaveRecord as AudioAutosaveRecord,
  type ExportPreset,
  type LoudnessReading,
  type PeakMeterReading,
  type RecoverySnapshot as AudioRecoverySnapshot,
  type SilenceRegion,
  type VerificationFinding as AudioVerificationFinding,
  type VerificationReport as AudioVerificationReport,
  type WaveformPeaks as AudioWaveformPeaks,
} from "./types.js";

export {
  createAudioTimeline,
  type AudioTimeline,
  type AudioTimelineSession,
  type OpenAudioTimelineInput,
} from "./audio-timeline/audio-timeline.js";

export {
  createMultiTrackManager,
  type ManagedAudioTrack,
  type MultiTrackManager,
} from "./multi-track/multi-track.js";

export {
  createAudioClipManager,
  type AudioClipManager,
  type PlaceAudioClipInput,
} from "./clip-manager/audio-clip-manager.js";

export {
  createRecordingEngine,
  type RecordingChunk,
  type RecordingEngine,
  type RecordingSession,
} from "./recording-engine/recording-engine.js";

export {
  createTrimTool as createAudioTrimTool,
  type TrimTool as AudioTrimTool,
} from "./trim-tool/trim-tool.js";

export {
  createSplitTool as createAudioSplitTool,
  type SplitResult as AudioSplitResult,
  type SplitTool as AudioSplitTool,
} from "./split-tool/split-tool.js";

export {
  createFadesService,
  type CrossfadeResult,
  type FadesService,
} from "./fades/fades.js";

export {
  createClipGainService,
  type ClipGainService,
} from "./clip-gain/clip-gain.js";

export {
  createSilenceDetectionService,
  type SilenceDetectionOptions,
  type SilenceDetectionService,
} from "./silence-detection/silence-detection.js";

export {
  createMixerPanelController,
  type MixerChannelState,
  type MixerPanelController,
} from "./mixer/mixer-panel.js";

export {
  createVolumeAutomationService,
  type VolumeAutomationLane,
  type VolumeAutomationService,
} from "./volume-automation/volume-automation.js";

export {
  createPanControls,
  type PanControls,
} from "./pan-controls/pan-controls.js";

export {
  createMuteSoloService,
  type MuteSoloService,
} from "./mute-solo/mute-solo.js";

export {
  createMasterBus,
  type MasterBus,
  type MasterBusState,
} from "./master-bus/master-bus.js";

export {
  createPeakMeter,
  createLoudnessMeter,
  type LoudnessMeter,
  type PeakMeter,
} from "./meters/meters.js";

export {
  createEffectsGraph,
  type EffectKind,
  type EffectNode,
  type EffectParams,
  type EffectProcessResult,
  type EffectsGraph,
} from "./dsp-graph/dsp-graph.js";

export {
  createAudioVersionHistoryBridge,
  type AudioVersionHistoryBridge,
} from "./version-history/version-history.js";

export {
  createUndoRedoStack as createAudioUndoRedoStack,
  type EditCommand as AudioEditCommand,
  type UndoRedoStack as AudioUndoRedoStack,
} from "./undo-redo/undo-redo.js";

export {
  createAutosaveStore as createAudioAutosaveStore,
  type AutosaveStore as AudioAutosaveStore,
} from "./autosave/autosave.js";

export {
  createRecoveryStore as createAudioRecoveryStore,
  type RecoveryPayload as AudioRecoveryPayload,
  type RecoveryStore as AudioRecoveryStore,
} from "./recovery/recovery.js";

export {
  createExportPresetsRegistry,
  type ExportPresetsRegistry,
} from "./export-presets/export-presets.js";

export {
  createAudioKeyboard,
  type AudioKeyboard,
  type ShortcutBindingSpec as AudioShortcutBindingSpec,
  type ShortcutConflict as AudioShortcutConflict,
  type ShortcutValidationResult as AudioShortcutValidationResult,
} from "./keyboard/keyboard.js";

export {
  createAudioA11y,
  type A11yAnnouncement as AudioA11yAnnouncement,
  type AudioA11y,
} from "./accessibility/a11y.js";

export {
  createWorkspaceVerification as createAudioWorkspaceVerification,
  type VerifiableAudioWorkspace,
  type WorkspaceVerification as AudioWorkspaceVerification,
} from "./workspace-verification/workspace-verification.js";

export {
  createAdvancedMixer,
  createAutomationCurvesService,
  createAudioRestorationService,
  createProfessionalMastering,
  type AdvancedMixer,
  type AutomationCurvesService,
  type AudioRestorationService,
  type ProfessionalMastering,
} from "./pro/index.js";
