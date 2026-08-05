/**
 * Video Editing Workspace public API (Sprint 18 V1 + Sprint 19 V2).
 */

export {
  createVideoEditingWorkspace,
  type OpenEditingSessionInput,
  type VideoEditingWorkspace,
  type VideoEditingWorkspaceOptions,
} from "./video-editing-workspace.js";

export {
  VIDEO_EDITING_COMMAND_IDS,
  VIDEO_EDITING_PANEL_IDS,
  VIDEO_EDITING_SERVICE_IDS,
  VIDEO_EDITING_VERSION,
  type AudioEnvelope,
  type AutosaveRecord,
  type EditingSelection,
  type InspectorState,
  type MediaBinItem,
  type MinimapState,
  type PlayheadState,
  type PreviewState,
  type RecoverySnapshot,
  type RulerTick,
  type TrackFlags,
  type TrackFolder,
  type VerificationFinding,
  type VerificationReport,
  type VideoEditingLifecycle,
  type WaveformPeaks,
  type ZoomViewState,
} from "./types.js";

export {
  createTimelineWorkspace,
  type TimelineWorkspace,
  type TimelineWorkspaceSession,
} from "./timeline-workspace/timeline-workspace.js";

export {
  createTrackManager,
  type ManagedTrack,
  type TrackManager,
} from "./track-manager/track-manager.js";

export {
  createClipManager,
  type ClipManager,
  type PlaceClipInput,
} from "./clip-manager/clip-manager.js";

export { createPlayhead, type Playhead } from "./playhead/playhead.js";

export {
  createZoomNavigation,
  type ZoomNavigation,
} from "./zoom-navigation/zoom-navigation.js";

export { createTrimTool, type TrimTool } from "./trim-tool/trim-tool.js";

export {
  createSplitTool,
  type SplitResult,
  type SplitTool,
} from "./split-tool/split-tool.js";

export {
  createRippleDeleteTool,
  type RippleDeleteOptions,
  type RippleDeleteTool,
} from "./ripple-delete/ripple-delete.js";

export {
  createPreviewPanelController,
  type PreviewPanelController,
} from "./preview-panel/preview-panel.js";

export {
  createInspectorPanelController,
  type InspectorPanelController,
} from "./inspector-panel/inspector-panel.js";

export { createMediaBin, type MediaBin } from "./media-bin/media-bin.js";

export {
  createUndoRedoStack,
  type EditCommand,
  type UndoRedoStack,
} from "./undo-redo/undo-redo.js";

export {
  createAutosaveStore,
  type AutosaveStore,
} from "./autosave/autosave.js";

export {
  createWorkspaceVerification,
  type VerifiableEditingWorkspace,
  type WorkspaceVerification,
} from "./workspace-verification/workspace-verification.js";

export {
  createSnappingService,
  type SnapResult,
  type SnappingService,
} from "./snapping/snapping.js";

export {
  createMarkersService,
  type MarkersService,
} from "./markers/markers.js";

export { createTimelineRuler, type TimelineRuler } from "./ruler/ruler.js";

export {
  createTimelineMinimap,
  type TimelineMinimap,
} from "./minimap/minimap.js";

export { createSlipEditTool, type SlipEditTool } from "./slip-edit/slip-edit.js";

export {
  createSlideEditTool,
  type SlideEditTool,
} from "./slide-edit/slide-edit.js";

export {
  createRollEditTool,
  type RollEditResult,
  type RollEditTool,
} from "./roll-edit/roll-edit.js";

export {
  createClipLinkingService,
  type ClipLinkGroup,
  type ClipLinkingService,
} from "./clip-linking/clip-linking.js";

export {
  createNestedSequencesService,
  nestedMediaId,
  parseNestedTimelineId,
  NESTED_MEDIA_PREFIX,
  type NestedSequencePlacement,
  type NestedSequencesService,
} from "./nested-sequences/nested-sequences.js";

export {
  createTrackFolderManager,
  type TrackFolderManager,
} from "./track-folders/track-folders.js";

export {
  createWaveformService,
  type WaveformService,
} from "./audio-waveforms/audio-waveforms.js";

export {
  createAudioMeters,
  type AudioMeterReading,
  type AudioMeters,
} from "./audio-meters/audio-meters.js";

export {
  createAudioControls,
  type AudioControls,
} from "./audio-controls/audio-controls.js";

export {
  createRecoveryStore,
  type RecoveryPayload,
  type RecoveryStore,
} from "./recovery/recovery.js";

export {
  createTimelineOptimizer,
  type TimelineOptimizer,
  type VisibleClipQuery,
} from "./performance/timeline-optimizer.js";

export {
  createProxyWorkflow,
  type ProxyWorkflow,
} from "./performance/proxy-workflow.js";

export {
  createBackgroundCache,
  type BackgroundCache,
  type CacheJob,
} from "./performance/background-cache.js";

export {
  createMemoryOptimizer,
  type MemoryOptimizer,
} from "./performance/memory.js";

export {
  createKeyboardEditing,
  type KeyboardEditing,
  type ShortcutBindingSpec,
} from "./keyboard-editing/keyboard-editing.js";
