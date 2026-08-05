import type { CollaborationFoundation } from "../collaboration/collaboration-foundation.js";
import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import type { MediaEngine } from "../media-engine/media-engine.js";
import { createMediaEngine } from "../media-engine/media-engine.js";
import type { ProjectAssetFoundation } from "../project-asset-foundation/foundation.js";
import { createProjectAssetFoundation } from "../project-asset-foundation/foundation.js";
import type { StudioShell } from "../workspace/studio-shell.js";
import { createStudioShell } from "../workspace/studio-shell.js";
import {
  createAudioControls,
  type AudioControls,
} from "./audio-controls/audio-controls.js";
import {
  createAudioMeters,
  type AudioMeters,
} from "./audio-meters/audio-meters.js";
import {
  createWaveformService,
  type WaveformService,
} from "./audio-waveforms/audio-waveforms.js";
import {
  createA11yPolish,
  type A11yPolish,
} from "./accessibility/a11y-polish.js";
import {
  createAutosaveStore,
  type AutosaveStore,
} from "./autosave/autosave.js";
import {
  createBetaReadiness,
  type BetaReadiness,
} from "./beta/beta-readiness.js";
import {
  createBetaFeedbackStore,
  type BetaFeedbackStore,
  type FeedbackContextSnapshot,
} from "./beta/feedback.js";
import {
  createClipLinkingService,
  type ClipLinkingService,
} from "./clip-linking/clip-linking.js";
import {
  createClipManager,
  type ClipManager,
} from "./clip-manager/clip-manager.js";
import {
  createCrashReporter,
  type CrashReporter,
} from "./diagnostics/crash-reporter.js";
import {
  createVideoWorkspaceLogger,
  type VideoWorkspaceLogger,
} from "./diagnostics/logger.js";
import {
  createWorkspaceDiagnostics,
  type WorkspaceDiagnostics,
} from "./diagnostics/workspace-diagnostics.js";
import {
  createInspectorPanelController,
  type InspectorPanelController,
} from "./inspector-panel/inspector-panel.js";
import {
  createKeyboardEditing,
  type KeyboardEditing,
} from "./keyboard-editing/keyboard-editing.js";
import {
  createMarkersService,
  type MarkersService,
} from "./markers/markers.js";
import { createMediaBin, type MediaBin } from "./media-bin/media-bin.js";
import {
  createTimelineMinimap,
  type TimelineMinimap,
} from "./minimap/minimap.js";
import {
  createNestedSequencesService,
  type NestedSequencesService,
} from "./nested-sequences/nested-sequences.js";
import {
  createBackgroundAssetLoader,
  type BackgroundAssetLoader,
} from "./performance/asset-loader.js";
import {
  createBackgroundCache,
  type BackgroundCache,
} from "./performance/background-cache.js";
import {
  createMemoryOptimizer,
  type MemoryOptimizer,
} from "./performance/memory.js";
import {
  createProxyWorkflow,
  type ProxyWorkflow,
} from "./performance/proxy-workflow.js";
import {
  createSmartMediaCache,
  type SmartMediaCache,
} from "./performance/smart-media-cache.js";
import {
  createTimelineOptimizer,
  type TimelineOptimizer,
} from "./performance/timeline-optimizer.js";
import {
  createCrossPlatformHelpers,
  type CrossPlatformHelpers,
} from "./platform/cross-platform.js";
import { createPlayhead, type Playhead } from "./playhead/playhead.js";
import {
  createPreviewPanelController,
  type PreviewPanelController,
} from "./preview-panel/preview-panel.js";
import {
  createEditErrorBoundary,
  type EditErrorBoundary,
} from "./recovery/error-boundary.js";
import {
  createRecoveryStore,
  type RecoveryStore,
} from "./recovery/recovery.js";
import {
  createRippleDeleteTool,
  type RippleDeleteTool,
} from "./ripple-delete/ripple-delete.js";
import {
  createRollEditTool,
  type RollEditTool,
} from "./roll-edit/roll-edit.js";
import { createTimelineRuler, type TimelineRuler } from "./ruler/ruler.js";
import {
  createSlideEditTool,
  type SlideEditTool,
} from "./slide-edit/slide-edit.js";
import {
  createSlipEditTool,
  type SlipEditTool,
} from "./slip-edit/slip-edit.js";
import {
  createSnappingService,
  type SnappingService,
} from "./snapping/snapping.js";
import {
  createSplitTool,
  type SplitTool,
} from "./split-tool/split-tool.js";
import {
  createTimelineWorkspace,
  type TimelineWorkspace,
  type TimelineWorkspaceSession,
} from "./timeline-workspace/timeline-workspace.js";
import {
  createTrackFolderManager,
  type TrackFolderManager,
} from "./track-folders/track-folders.js";
import {
  createTrackManager,
  type TrackManager,
} from "./track-manager/track-manager.js";
import {
  createTrimTool,
  type TrimTool,
} from "./trim-tool/trim-tool.js";
import {
  VIDEO_EDITING_COMMAND_IDS,
  VIDEO_EDITING_PANEL_IDS,
  VIDEO_EDITING_RELEASE_FLAG,
  VIDEO_EDITING_SERVICE_IDS,
  VIDEO_EDITING_VERSION,
  type VideoEditingLifecycle,
} from "./types.js";
import {
  createUndoRedoStack,
  type UndoRedoStack,
} from "./undo-redo/undo-redo.js";
import {
  createUxConsistencyReview,
  type UxConsistencyReview,
} from "./ux/consistency-review.js";
import {
  createWorkspaceVerification,
  type WorkspaceVerification,
} from "./workspace-verification/workspace-verification.js";
import {
  createZoomNavigation,
  type ZoomNavigation,
} from "./zoom-navigation/zoom-navigation.js";

export interface VideoEditingWorkspaceOptions {
  readonly kernel?: StudioKernel;
  readonly shell?: StudioShell;
  readonly foundation?: ProjectAssetFoundation;
  readonly mediaEngine?: MediaEngine;
  /** Optional — read-only collab integration; no multi-user edit sync */
  readonly collaboration?: CollaborationFoundation;
  readonly seedDefaults?: boolean;
  readonly autosaveIntervalMs?: number;
  readonly backupIntervalMs?: number;
}

export interface OpenEditingSessionInput {
  readonly sessionId: string;
  readonly workspaceId?: string;
  readonly projectId: string;
  readonly timelineId: string;
  readonly timelineName?: string;
  readonly frameRate?: number;
  readonly createDefaultTracks?: boolean;
}

export interface VideoEditingWorkspace {
  readonly version: string;
  readonly lifecycle: VideoEditingLifecycle;
  readonly kernel: StudioKernel;
  readonly shell: StudioShell;
  readonly foundation: ProjectAssetFoundation;
  readonly mediaEngine: MediaEngine;
  readonly collaboration?: CollaborationFoundation;
  readonly timelineWorkspace: TimelineWorkspace;
  readonly tracks: TrackManager;
  readonly clips: ClipManager;
  readonly playhead: Playhead;
  readonly zoom: ZoomNavigation;
  readonly trim: TrimTool;
  readonly split: SplitTool;
  readonly ripple: RippleDeleteTool;
  readonly preview: PreviewPanelController;
  readonly inspector: InspectorPanelController;
  readonly mediaBin: MediaBin;
  readonly undoRedo: UndoRedoStack;
  readonly autosave: AutosaveStore;
  readonly verification: WorkspaceVerification;
  /** Sprint 19 */
  readonly snapping: SnappingService;
  readonly markers: MarkersService;
  readonly ruler: TimelineRuler;
  readonly minimap: TimelineMinimap;
  readonly slip: SlipEditTool;
  readonly slide: SlideEditTool;
  readonly roll: RollEditTool;
  readonly clipLinking: ClipLinkingService;
  readonly nestedSequences: NestedSequencesService;
  readonly trackFolders: TrackFolderManager;
  readonly waveforms: WaveformService;
  readonly audio: AudioControls;
  readonly meters: AudioMeters;
  readonly recovery: RecoveryStore;
  readonly optimizer: TimelineOptimizer;
  readonly proxyWorkflow: ProxyWorkflow;
  readonly backgroundCache: BackgroundCache;
  readonly memory: MemoryOptimizer;
  readonly keyboard: KeyboardEditing;
  /** Release 0.1 — Professional Video Workspace Beta */
  readonly smartCache: SmartMediaCache;
  readonly assetLoader: BackgroundAssetLoader;
  readonly errorBoundary: EditErrorBoundary;
  readonly logger: VideoWorkspaceLogger;
  readonly crashReporter: CrashReporter;
  readonly diagnostics: WorkspaceDiagnostics;
  readonly feedback: BetaFeedbackStore;
  readonly uxConsistency: UxConsistencyReview;
  readonly platform: CrossPlatformHelpers;
  readonly a11y: A11yPolish;
  readonly betaReadiness: BetaReadiness;
  boot(): void;
  shutdown(reason?: string): void;
  openSession(input: OpenEditingSessionInput): TimelineWorkspaceSession;
  closeSession(): void;
  /** Run beta readiness verification (Release 0.1). */
  verifyBetaReadiness(): ReturnType<BetaReadiness["verify"]>;
}

/**
 * Video Editing Workspace — composition root (Sprint 18 + Sprint 19 + Release 0.1).
 * Headless professional editing engine + workspace shell wiring.
 * Optional collaboration is read-only; no multi-user edit sync.
 */
export function createVideoEditingWorkspace(
  options: VideoEditingWorkspaceOptions = {},
): VideoEditingWorkspace {
  const seedDefaults = options.seedDefaults !== false;

  const shell =
    options.shell ??
    createStudioShell({
      ...(options.kernel !== undefined ? { kernel: options.kernel } : {}),
      seedDefaults,
    });
  const kernel = shell.kernel;

  const foundation =
    options.foundation ??
    createProjectAssetFoundation({ shell, seedDefaults });

  const mediaEngine =
    options.mediaEngine ??
    createMediaEngine({ kernel, foundation, seedDefaults });

  const collaboration = options.collaboration;
  const events: EventBus = kernel.events;

  let lifecycle: VideoEditingLifecycle = "created";
  let activeSessionId = "";
  let activeTimelineId = "";
  let activeProjectId = "";

  const undoRedo = createUndoRedoStack({
    events,
    sessionId: () => activeSessionId,
  });

  const timelineWorkspace = createTimelineWorkspace({
    events,
    timelineModel: mediaEngine.timeline,
  });

  const ruler = createTimelineRuler();
  const keyboard = createKeyboardEditing();
  const memory = createMemoryOptimizer();
  const uxConsistency = createUxConsistencyReview();
  const platform = createCrossPlatformHelpers();
  const a11y = createA11yPolish();
  const betaReadiness = createBetaReadiness();
  const logger = createVideoWorkspaceLogger({
    events,
    sessionId: () => activeSessionId,
    category: "video-editing",
  });
  const crashReporter = createCrashReporter({
    events,
    sessionId: () => activeSessionId,
    logger,
  });
  const feedback = createBetaFeedbackStore({
    events,
    editorVersion: VIDEO_EDITING_VERSION,
    defaultContext: (): Partial<FeedbackContextSnapshot> => ({
      dirty: autosave?.isDirty?.() ?? false,
      clipCount: optimizer?.clipCount?.() ?? 0,
      ...(activeSessionId ? { sessionId: activeSessionId } : {}),
      ...(activeProjectId ? { projectId: activeProjectId } : {}),
      ...(activeTimelineId ? { timelineId: activeTimelineId } : {}),
    }),
  });

  let tracks!: TrackManager;
  let clips!: ClipManager;
  let playhead!: Playhead;
  let zoom!: ZoomNavigation;
  let trim!: TrimTool;
  let split!: SplitTool;
  let ripple!: RippleDeleteTool;
  let preview!: PreviewPanelController;
  let inspector!: InspectorPanelController;
  let autosave!: AutosaveStore;
  let snapping!: SnappingService;
  let markers!: MarkersService;
  let minimap!: TimelineMinimap;
  let slip!: SlipEditTool;
  let slide!: SlideEditTool;
  let roll!: RollEditTool;
  let clipLinking!: ClipLinkingService;
  let nestedSequences!: NestedSequencesService;
  let trackFolders!: TrackFolderManager;
  let waveforms!: WaveformService;
  let audio!: AudioControls;
  let meters!: AudioMeters;
  let recovery!: RecoveryStore;
  let optimizer!: TimelineOptimizer;
  let proxyWorkflow!: ProxyWorkflow;
  let backgroundCache!: BackgroundCache;
  let smartCache!: SmartMediaCache;
  let assetLoader!: BackgroundAssetLoader;
  let errorBoundary!: EditErrorBoundary;

  const diagnostics = createWorkspaceDiagnostics({
    logger,
    memory,
    optimizer: () => optimizer,
    smartCache: () => smartCache,
    autosave: () => autosave,
    errorBoundary: () => errorBoundary,
    crashReporter,
    mediaDiagnostics: mediaEngine.diagnostics,
  });

  const mediaBin = createMediaBin({
    mediaRegistry: mediaEngine.media,
    assets: foundation.assets,
  });

  const verification = createWorkspaceVerification();

  function markDirty(): void {
    autosave?.markDirty();
  }

  function wireSessionControllers(session: TimelineWorkspaceSession): void {
    activeSessionId = session.sessionId;
    activeTimelineId = session.timelineId;
    activeProjectId = session.projectId;

    autosave = createAutosaveStore({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      projectId: () => activeProjectId,
      assets: foundation.assets,
      versions: foundation.versions,
      ...(options.autosaveIntervalMs !== undefined
        ? { intervalMs: options.autosaveIntervalMs }
        : {}),
    });

    recovery = createRecoveryStore({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      projectId: () => activeProjectId,
      ...(options.backupIntervalMs !== undefined
        ? { backupIntervalMs: options.backupIntervalMs }
        : {}),
    });

    tracks = createTrackManager({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    trackFolders = createTrackFolderManager({
      events,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    clipLinking = createClipLinkingService({
      events,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    clips = createClipManager({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
      onSelectionChanged: (selection) => {
        inspector.refresh(selection);
      },
    });

    playhead = createPlayhead({
      events,
      sessionId: () => activeSessionId,
      durationMs: () => session.durationMs(),
    });

    zoom = createZoomNavigation({
      events,
      sessionId: () => activeSessionId,
    });

    snapping = createSnappingService({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
    });

    markers = createMarkersService({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
    });

    trim = createTrimTool({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
    });

    split = createSplitTool({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
    });

    ripple = createRippleDeleteTool({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
      resolveLinked: (ids) => {
        const out = new Set<string>();
        for (const id of ids) {
          for (const linked of clipLinking.linkedWith(id)) {
            out.add(linked);
          }
        }
        return [...out];
      },
    });

    slip = createSlipEditTool({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
    });

    slide = createSlideEditTool({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
    });

    roll = createRollEditTool({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
    });

    nestedSequences = createNestedSequencesService({
      events,
      timeline: mediaEngine.timeline,
      media: mediaEngine.media,
      assets: foundation.assets,
      projectId: () => activeProjectId,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
    });

    waveforms = createWaveformService({
      events,
      sessionId: () => activeSessionId,
    });

    audio = createAudioControls({
      events,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
    });

    meters = createAudioMeters({ tracks, audio });

    proxyWorkflow = createProxyWorkflow({
      events,
      sessionId: () => activeSessionId,
      proxies: mediaEngine.proxies,
      media: mediaEngine.media,
    });

    smartCache = createSmartMediaCache({
      events,
      sessionId: () => activeSessionId,
      proxyWorkflow,
      maxEntries: memory.limits().maxMediaCacheEntries,
    });

    preview = createPreviewPanelController({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
    });
    preview.setProxyResolver((mediaId) => smartCache.resolveMediaId(mediaId));

    inspector = createInspectorPanelController({
      timeline: mediaEngine.timeline,
      tracks,
    });

    minimap = createTimelineMinimap({
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      zoom,
      playhead,
    });

    optimizer = createTimelineOptimizer({
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      tracks,
    });

    backgroundCache = createBackgroundCache({
      events,
      sessionId: () => activeSessionId,
      waveforms,
      optimizer,
    });

    assetLoader = createBackgroundAssetLoader({
      events,
      sessionId: () => activeSessionId,
      projectId: () => activeProjectId,
      media: mediaEngine.media,
      assets: foundation.assets,
      mediaBin,
      smartCache,
      backgroundCache,
    });

    errorBoundary = createEditErrorBoundary({
      events,
      sessionId: () => activeSessionId,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
    });
    errorBoundary.captureGoodState();

    timelineWorkspace.bindControllers({ tracks, clips, playhead, zoom });

    events.subscribe("video-editing.playhead.changed", (payload) => {
      if (payload.sessionId === activeSessionId) {
        preview.refresh(payload.timeMs);
        minimap.refresh();
      }
    });

    recovery.checkpoint("session", "session open");
    logger.info("Editing session controllers wired", {
      timelineId: activeTimelineId,
      projectId: activeProjectId,
    });
  }

  function registerShellIntegration(workspaceId: string): void {
    if (!shell.workspaces.has(workspaceId)) {
      shell.workspaces.create({
        id: workspaceId,
        name: "Video Editing",
        kind: "video-editing",
        metadata: { sprint: "19" },
      });
    }

    shell.multiWorkspace.open(workspaceId);
    shell.multiWorkspace.switchTo(workspaceId);

    const layout = shell.layout.ensure(workspaceId, "slot-timeline");
    const leaves = shell.layout.listLeaves(workspaceId);
    const rootLeaf = leaves[0];
    if (rootLeaf) {
      shell.layout.split(
        workspaceId,
        rootLeaf.id,
        "horizontal",
        "slot-preview",
        0.35,
      );
      const afterPreview = shell.layout.listLeaves(workspaceId);
      const timelineLeaf = afterPreview.find(
        (l) => l.panelSlotId === "slot-timeline",
      );
      if (timelineLeaf) {
        shell.layout.split(
          workspaceId,
          timelineLeaf.id,
          "vertical",
          "slot-media-bin",
          0.25,
        );
      }
      const afterBin = shell.layout.listLeaves(workspaceId);
      const previewLeaf = afterBin.find(
        (l) => l.panelSlotId === "slot-preview",
      );
      if (previewLeaf) {
        shell.layout.split(
          workspaceId,
          previewLeaf.id,
          "vertical",
          "slot-inspector",
          0.7,
        );
      }
    }
    void layout;

    const panels: Array<{
      id: string;
      title: string;
      slotId: string;
    }> = [
      {
        id: VIDEO_EDITING_PANEL_IDS.mediaBin,
        title: "Media Bin",
        slotId: "slot-media-bin",
      },
      {
        id: VIDEO_EDITING_PANEL_IDS.preview,
        title: "Preview",
        slotId: "slot-preview",
      },
      {
        id: VIDEO_EDITING_PANEL_IDS.timeline,
        title: "Timeline",
        slotId: "slot-timeline",
      },
      {
        id: VIDEO_EDITING_PANEL_IDS.inspector,
        title: "Inspector",
        slotId: "slot-inspector",
      },
    ];

    for (const p of panels) {
      if (!shell.panels.get(workspaceId, p.id)) {
        shell.panels.register({
          id: p.id,
          title: p.title,
          workspaceId,
          slotId: p.slotId,
          closable: true,
        });
      }
      shell.panels.open(workspaceId, p.id);
    }
    shell.panels.focus(workspaceId, VIDEO_EDITING_PANEL_IDS.timeline);

    shell.accessibility.setFocusOrder(workspaceId, [
      VIDEO_EDITING_PANEL_IDS.mediaBin,
      VIDEO_EDITING_PANEL_IDS.preview,
      VIDEO_EDITING_PANEL_IDS.timeline,
      VIDEO_EDITING_PANEL_IDS.inspector,
    ]);

    // High contrast + keyboard-first prefs (Release 0.1 a11y polish)
    a11y.ensureHighContrast(shell, workspaceId);
    a11y.ensureFocusOrder(shell, workspaceId);

    registerCommands();
    keyboard.applyDefaults(shell);
  }

  function registerCommands(): void {
    const cmds: Array<{
      id: string;
      title: string;
      keywords: string[];
      handler: () => void;
    }> = [
      {
        id: VIDEO_EDITING_COMMAND_IDS.trim,
        title: "Trim Clip",
        keywords: ["trim", "in", "out", "edit"],
        handler: () => {
          const sel = clips.getSelection().clipIds[0];
          if (!sel) {
            return;
          }
          shell.accessibility.announce(`Trim ready for ${sel}`, "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.split,
        title: "Split at Playhead",
        keywords: ["split", "razor", "cut"],
        handler: () => {
          const time = playhead.getState().timeMs;
          const sel = clips.getSelection().clipIds;
          if (sel.length === 0) {
            return;
          }
          split.splitSelected(time, sel);
          shell.accessibility.announce("Split at playhead", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.rippleDelete,
        title: "Ripple Delete",
        keywords: ["ripple", "delete", "remove"],
        handler: () => {
          const sel = clips.getSelection().clipIds;
          if (sel.length === 0) {
            return;
          }
          ripple.rippleDelete(sel, { includeLinked: true });
          clips.clearSelection();
          shell.accessibility.announce("Ripple delete applied", "assertive");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.undo,
        title: "Undo",
        keywords: ["undo", "history"],
        handler: () => {
          undoRedo.undo();
          shell.accessibility.announce("Undo", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.redo,
        title: "Redo",
        keywords: ["redo", "history"],
        handler: () => {
          undoRedo.redo();
          shell.accessibility.announce("Redo", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.playPause,
        title: "Play / Pause",
        keywords: ["play", "pause", "preview"],
        handler: () => {
          playhead.toggle();
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.autosaveNow,
        title: "Autosave Now",
        keywords: ["save", "autosave"],
        handler: () => {
          autosave.saveNow("manual autosave");
          shell.accessibility.announce("Timeline autosaved", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.slip,
        title: "Slip Edit",
        keywords: ["slip", "edit"],
        handler: () => {
          const sel = clips.getSelection().clipIds[0];
          if (!sel) {
            return;
          }
          slip.slip(sel, 100);
          shell.accessibility.announce("Slip edit applied", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.slide,
        title: "Slide Edit",
        keywords: ["slide", "edit"],
        handler: () => {
          const sel = clips.getSelection().clipIds[0];
          if (!sel) {
            return;
          }
          slide.slide(sel, 100);
          shell.accessibility.announce("Slide edit applied", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.roll,
        title: "Roll Edit",
        keywords: ["roll", "edit"],
        handler: () => {
          const sel = clips.getSelection().clipIds;
          if (sel.length < 2) {
            shell.accessibility.announce(
              "Select two adjacent clips to roll",
              "assertive",
            );
            return;
          }
          roll.roll(sel[0]!, sel[1]!, 100);
          shell.accessibility.announce("Roll edit applied", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.linkClips,
        title: "Link Clips",
        keywords: ["link", "clips"],
        handler: () => {
          const sel = clips.getSelection().clipIds;
          if (sel.length < 2) {
            return;
          }
          clipLinking.link(sel);
          shell.accessibility.announce("Clips linked", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.unlinkClips,
        title: "Unlink Clips",
        keywords: ["unlink", "clips"],
        handler: () => {
          const sel = clips.getSelection().clipIds;
          clipLinking.unlink(sel);
          shell.accessibility.announce("Clips unlinked", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.addMarker,
        title: "Add Marker",
        keywords: ["marker", "timeline"],
        handler: () => {
          const time = playhead.getState().timeMs;
          const id = `mk-${Date.now()}`;
          markers.add({ id, timeMs: time, label: "Marker" });
          shell.accessibility.announce(`Marker added at ${time}ms`, "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.toggleSnap,
        title: "Toggle Snapping",
        keywords: ["snap", "snapping"],
        handler: () => {
          const next = !snapping.isEnabled();
          snapping.setEnabled(next);
          shell.accessibility.announce(
            next ? "Snapping on" : "Snapping off",
            "polite",
          );
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.stepFrameForward,
        title: "Step Frame Forward",
        keywords: ["frame", "step", "forward"],
        handler: () => {
          const fr = preview.getState().frameRate;
          playhead.stepFrames(1, fr);
          shell.accessibility.announce("Frame forward", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.stepFrameBackward,
        title: "Step Frame Backward",
        keywords: ["frame", "step", "back"],
        handler: () => {
          const fr = preview.getState().frameRate;
          playhead.stepFrames(-1, fr);
          shell.accessibility.announce("Frame backward", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.toggleLoop,
        title: "Toggle Loop Playback",
        keywords: ["loop", "playback"],
        handler: () => {
          const ph = playhead.getState();
          const next = !ph.loopEnabled;
          const duration = timelineWorkspace.getSession()?.durationMs() ?? 0;
          playhead.setLoop(next, 0, duration > 0 ? duration : 5000);
          preview.setLoopEnabled(next);
          shell.accessibility.announce(
            next ? "Loop enabled" : "Loop disabled",
            "polite",
          );
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.toggleFullscreen,
        title: "Toggle Preview Fullscreen",
        keywords: ["fullscreen", "preview"],
        handler: () => {
          preview.toggleFullscreen();
          shell.accessibility.announce(
            preview.getState().fullscreen
              ? "Preview fullscreen"
              : "Preview windowed",
            "polite",
          );
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.toggleMute,
        title: "Toggle Track Mute",
        keywords: ["mute", "audio"],
        handler: () => {
          const trackId =
            clips.getSelection().trackIds[0] ?? tracks.list()[0]?.id;
          if (!trackId) {
            return;
          }
          const t = tracks.get(trackId);
          audio.muteTrack(trackId, !t?.flags.muted);
          shell.accessibility.announce("Track mute toggled", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.toggleSolo,
        title: "Toggle Track Solo",
        keywords: ["solo", "audio"],
        handler: () => {
          const trackId =
            clips.getSelection().trackIds[0] ?? tracks.list()[0]?.id;
          if (!trackId) {
            return;
          }
          const t = tracks.get(trackId);
          audio.soloTrack(trackId, !t?.flags.solo);
          shell.accessibility.announce("Track solo toggled", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.crashCheckpoint,
        title: "Crash Recovery Checkpoint",
        keywords: ["recovery", "checkpoint", "crash"],
        handler: () => {
          recovery.checkpoint("crash", "manual checkpoint");
          shell.accessibility.announce("Crash checkpoint saved", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.restoreSession,
        title: "Restore Last Session",
        keywords: ["restore", "session", "recovery"],
        handler: () => {
          const latest = recovery.latest("session") ?? recovery.latest();
          if (!latest) {
            a11y.announce(shell, "No recovery snapshot", "assertive", "restore");
            return;
          }
          recovery.restore(latest.snapshot.id);
          a11y.announce(shell, "Session restored", "assertive", "restore");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.submitFeedback,
        title: "Submit Beta Feedback",
        keywords: ["feedback", "beta", "report"],
        handler: () => {
          feedback.submit({
            category: "other",
            severity: "medium",
            message: "In-app beta feedback shortcut",
            tags: ["shortcut"],
          });
          a11y.announceOp(shell, "feedback", "Beta feedback recorded", "polite");
        },
      },
      {
        id: VIDEO_EDITING_COMMAND_IDS.runDiagnostics,
        title: "Run Workspace Diagnostics",
        keywords: ["diagnostics", "health", "report"],
        handler: () => {
          const report = diagnostics.collect();
          logger.info("Diagnostics collected", {
            errors: report.summary.errors,
            warnings: report.summary.warnings,
          });
          a11y.announce(
            shell,
            `Diagnostics: ${report.summary.errors} errors, ${report.summary.warnings} warnings`,
            "polite",
          );
        },
      },
    ];

    for (const cmd of cmds) {
      if (!shell.commands.get(cmd.id)) {
        shell.commands.register({
          id: cmd.id,
          title: cmd.title,
          category: "video-editing",
          keywords: cmd.keywords,
          handler: cmd.handler,
        });
      }
    }
  }

  function registerKernelIntegration(): void {
    if (!kernel.featureFlags.has("video-editing.workspace")) {
      kernel.featureFlags.define({
        key: "video-editing.workspace",
        description: "Video Editing Workspace V1 (Sprint 18)",
        defaultEnabled: true,
      });
    }
    if (!kernel.featureFlags.has("video-editing.workspace.v2")) {
      kernel.featureFlags.define({
        key: "video-editing.workspace.v2",
        description: "Professional Video Editing Workspace V2 (Sprint 19)",
        defaultEnabled: true,
      });
    }
    if (!kernel.featureFlags.has(VIDEO_EDITING_RELEASE_FLAG)) {
      kernel.featureFlags.define({
        key: VIDEO_EDITING_RELEASE_FLAG,
        description: "Professional Video Workspace Beta Release 0.1",
        defaultEnabled: true,
      });
    }

    ensureEditingCapability(kernel);

    const registrations: Array<[string, () => unknown]> = [
      [VIDEO_EDITING_SERVICE_IDS.workspace, () => workspace],
      [VIDEO_EDITING_SERVICE_IDS.timelineWorkspace, () => timelineWorkspace],
      [VIDEO_EDITING_SERVICE_IDS.mediaBin, () => mediaBin],
      [VIDEO_EDITING_SERVICE_IDS.undoRedo, () => undoRedo],
      [VIDEO_EDITING_SERVICE_IDS.verification, () => verification],
      [VIDEO_EDITING_SERVICE_IDS.ruler, () => ruler],
      [VIDEO_EDITING_SERVICE_IDS.keyboardEditing, () => keyboard],
      [VIDEO_EDITING_SERVICE_IDS.memory, () => memory],
      [VIDEO_EDITING_SERVICE_IDS.logger, () => logger],
      [VIDEO_EDITING_SERVICE_IDS.crashReporter, () => crashReporter],
      [VIDEO_EDITING_SERVICE_IDS.diagnostics, () => diagnostics],
      [VIDEO_EDITING_SERVICE_IDS.feedback, () => feedback],
      [VIDEO_EDITING_SERVICE_IDS.uxConsistency, () => uxConsistency],
      [VIDEO_EDITING_SERVICE_IDS.crossPlatform, () => platform],
      [VIDEO_EDITING_SERVICE_IDS.a11yPolish, () => a11y],
      [VIDEO_EDITING_SERVICE_IDS.betaReadiness, () => betaReadiness],
    ];

    for (const [id, factory] of registrations) {
      if (!kernel.services.has(id)) {
        kernel.services.register({ id, factory, singleton: true });
        events.publish("service.registered", { serviceId: id });
      }
    }

    if (!kernel.health.listComponents().includes("video-editing")) {
      kernel.health.register("video-editing", () => {
        const healthy = lifecycle === "booted" || lifecycle === "created";
        return {
          componentId: "video-editing",
          status: healthy ? "healthy" : "unhealthy",
          message: healthy ? "ok" : "not available",
          checkedAt: new Date(),
          details: {
            lifecycle,
            sessionId: activeSessionId || undefined,
            v2: kernel.featureFlags.isEnabled("video-editing.workspace.v2"),
            release01: kernel.featureFlags.isEnabled(VIDEO_EDITING_RELEASE_FLAG),
          },
        };
      });
    }
  }

  const workspace: VideoEditingWorkspace = {
    version: VIDEO_EDITING_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    shell,
    foundation,
    mediaEngine,
    ...(collaboration !== undefined ? { collaboration } : {}),
    timelineWorkspace,
    get tracks() {
      return tracks;
    },
    get clips() {
      return clips;
    },
    get playhead() {
      return playhead;
    },
    get zoom() {
      return zoom;
    },
    get trim() {
      return trim;
    },
    get split() {
      return split;
    },
    get ripple() {
      return ripple;
    },
    get preview() {
      return preview;
    },
    get inspector() {
      return inspector;
    },
    mediaBin,
    undoRedo,
    get autosave() {
      return autosave;
    },
    verification,
    get snapping() {
      return snapping;
    },
    get markers() {
      return markers;
    },
    ruler,
    get minimap() {
      return minimap;
    },
    get slip() {
      return slip;
    },
    get slide() {
      return slide;
    },
    get roll() {
      return roll;
    },
    get clipLinking() {
      return clipLinking;
    },
    get nestedSequences() {
      return nestedSequences;
    },
    get trackFolders() {
      return trackFolders;
    },
    get waveforms() {
      return waveforms;
    },
    get audio() {
      return audio;
    },
    get meters() {
      return meters;
    },
    get recovery() {
      return recovery;
    },
    get optimizer() {
      return optimizer;
    },
    get proxyWorkflow() {
      return proxyWorkflow;
    },
    get backgroundCache() {
      return backgroundCache;
    },
    memory,
    keyboard,
    get smartCache() {
      return smartCache;
    },
    get assetLoader() {
      return assetLoader;
    },
    get errorBoundary() {
      return errorBoundary;
    },
    logger,
    crashReporter,
    diagnostics,
    feedback,
    uxConsistency,
    platform,
    a11y,
    betaReadiness,

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Video Editing Workspace already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error(
          "Video Editing Workspace has been shut down; create a new instance",
        );
      }

      if (shell.lifecycle === "created") {
        shell.boot();
      }
      if (foundation.lifecycle === "created") {
        foundation.boot();
      }
      if (mediaEngine.lifecycle === "created") {
        mediaEngine.boot();
      }
      if (collaboration && collaboration.lifecycle === "created") {
        collaboration.boot();
      }

      registerKernelIntegration();

      lifecycle = "booted";
      logger.info("Video editing workspace booted", {
        version: VIDEO_EDITING_VERSION,
      });
      events.publish("video-editing.booted", {
        version: VIDEO_EDITING_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Video Editing Workspace is not booted");
      }
      if (timelineWorkspace.getSession()) {
        recovery?.checkpoint("session", "shutdown");
        timelineWorkspace.close();
      }
      events.publish(
        "video-editing.shutdown",
        reason ? { reason } : {},
      );
      lifecycle = "shutdown";
    },

    openSession(input) {
      if (lifecycle !== "booted") {
        throw new Error("Boot Video Editing Workspace before opening a session");
      }
      if (!kernel.featureFlags.isEnabled("video-editing.workspace.v2")) {
        throw new Error("Feature flag video-editing.workspace.v2 is disabled");
      }
      if (!kernel.featureFlags.isEnabled(VIDEO_EDITING_RELEASE_FLAG)) {
        throw new Error(`Feature flag ${VIDEO_EDITING_RELEASE_FLAG} is disabled`);
      }
      const workspaceId = input.workspaceId ?? `ve-ws-${input.sessionId}`;
      registerShellIntegration(workspaceId);

      const session = timelineWorkspace.open({
        sessionId: input.sessionId,
        workspaceId,
        projectId: input.projectId,
        timelineId: input.timelineId,
        ...(input.timelineName !== undefined
          ? { timelineName: input.timelineName }
          : {}),
        ...(input.frameRate !== undefined ? { frameRate: input.frameRate } : {}),
      });

      wireSessionControllers(session);
      undoRedo.clear();

      if (input.createDefaultTracks !== false) {
        if (tracks.list().length === 0) {
          tracks.addTrack({
            id: `${session.timelineId}-V1`,
            name: "V1",
            kind: "video",
          });
          tracks.addTrack({
            id: `${session.timelineId}-A1`,
            name: "A1",
            kind: "audio",
          });
        }
      }

      mediaBin.refresh(input.projectId);
      preview.refresh(0);
      inspector.refresh(clips.getSelection());
      optimizer.rebuildIndex();
      minimap.refresh();
      const mediaIds = mediaBin.list(input.projectId).map((m) => m.mediaId);
      if (mediaIds.length > 0) {
        assetLoader.enqueueMany(mediaIds);
        assetLoader.tick(8);
        // Drain cache jobs enqueued by asset metadata warm-up (bounded).
        let cacheTicks = 0;
        while (
          backgroundCache.pendingCount() > 0 &&
          cacheTicks < 32
        ) {
          backgroundCache.tick();
          cacheTicks += 1;
        }
      }
      a11y.announceOp(
        shell,
        "session-open",
        "Professional video editing session opened",
        "polite",
      );
      return session;
    },

    closeSession() {
      if (autosave?.isDirty()) {
        try {
          autosave.saveNow("session close");
        } catch (err) {
          crashReporter.capture(err, { op: "session-close-autosave" });
        }
      }
      recovery?.checkpoint("session", "session close");
      timelineWorkspace.close();
      activeSessionId = "";
      activeTimelineId = "";
      activeProjectId = "";
    },

    verifyBetaReadiness() {
      return betaReadiness.verify({
        kernel,
        shell,
        keyboard,
        memory,
        ux: uxConsistency,
        a11y,
        crashReporter,
        feedback,
        ...(optimizer !== undefined ? { optimizer } : {}),
        version: VIDEO_EDITING_VERSION,
      });
    },
  };

  return workspace;
}

function ensureEditingCapability(kernel: StudioKernel): void {
  const has = kernel.modules
    .list()
    .some((m) => m.capabilities.some((c) => c.id === "video-editing-workspace"));
  if (has) {
    const mod = kernel.modules.list().find((m) =>
      m.capabilities.some((c) => c.id === "video-editing-workspace"),
    );
    if (mod && !mod.capabilities.some((c) => c.id === "video-editing-workspace-v2")) {
      // Module already registered in V1 form — capability set is immutable; rely on feature flag.
    }
    return;
  }
  if (!kernel.modules.has("M2")) {
    kernel.modules.register({
      id: "M2",
      name: "Video Editing Workspace",
      role: "Timeline editing workspace V2",
      status: "kernel",
      capabilities: [
        {
          id: "video-editing-workspace",
          description:
            "Headless video editing workspace: tracks/clips/tools/panels (Sprint 18)",
        },
        {
          id: "video-editing-workspace-v2",
          description:
            "Professional editing: multi-track, slip/slide/roll, audio, recovery, proxy (Sprint 19)",
        },
        {
          id: "video-editing-workspace-release-0.1",
          description:
            "Beta hardening: large timelines, cache, autosave, diagnostics, feedback (Release 0.1)",
        },
      ],
    });
  }
}
