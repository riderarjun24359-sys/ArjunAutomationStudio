/**
 * Video Editing Workspace V1 public API (Sprint 18).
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
  type AutosaveRecord,
  type EditingSelection,
  type InspectorState,
  type MediaBinItem,
  type PlayheadState,
  type PreviewState,
  type TrackFlags,
  type VerificationFinding,
  type VerificationReport,
  type VideoEditingLifecycle,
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
