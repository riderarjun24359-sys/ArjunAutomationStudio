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
  createAutosaveStore,
  type AutosaveStore,
} from "./autosave/autosave.js";
import {
  createClipManager,
  type ClipManager,
} from "./clip-manager/clip-manager.js";
import {
  createInspectorPanelController,
  type InspectorPanelController,
} from "./inspector-panel/inspector-panel.js";
import { createMediaBin, type MediaBin } from "./media-bin/media-bin.js";
import { createPlayhead, type Playhead } from "./playhead/playhead.js";
import {
  createPreviewPanelController,
  type PreviewPanelController,
} from "./preview-panel/preview-panel.js";
import {
  createRippleDeleteTool,
  type RippleDeleteTool,
} from "./ripple-delete/ripple-delete.js";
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
  VIDEO_EDITING_SERVICE_IDS,
  VIDEO_EDITING_VERSION,
  type VideoEditingLifecycle,
} from "./types.js";
import {
  createUndoRedoStack,
  type UndoRedoStack,
} from "./undo-redo/undo-redo.js";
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
  boot(): void;
  shutdown(reason?: string): void;
  openSession(input: OpenEditingSessionInput): TimelineWorkspaceSession;
  closeSession(): void;
}

/**
 * Video Editing Workspace V1 — composition root (Sprint 18).
 * Headless professional editing engine + workspace shell wiring.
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

  // Controllers created lazily-ish after session open; placeholders replaced on openSession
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

    tracks = createTrackManager({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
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
    });

    preview = createPreviewPanelController({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
    });

    inspector = createInspectorPanelController({
      timeline: mediaEngine.timeline,
      tracks,
    });

    timelineWorkspace.bindControllers({ tracks, clips, playhead, zoom });

    // Keep preview in sync with playhead seeks
    events.subscribe("video-editing.playhead.changed", (payload) => {
      if (payload.sessionId === activeSessionId) {
        preview.refresh(payload.timeMs);
      }
    });
  }

  function registerShellIntegration(workspaceId: string): void {
    if (!shell.workspaces.has(workspaceId)) {
      shell.workspaces.create({
        id: workspaceId,
        name: "Video Editing",
        kind: "video-editing",
        metadata: { sprint: "18" },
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

    registerCommands();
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
          const clip = clips.get(sel);
          if (!clip) {
            return;
          }
          // No-op trim nudge for command path when no UI args — announce only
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
          ripple.rippleDelete(sel);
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

    const shortcuts: Array<{ id: string; chord: string; commandId: string }> = [
      {
        id: "ve.split",
        chord: "Ctrl+B",
        commandId: VIDEO_EDITING_COMMAND_IDS.split,
      },
      {
        id: "ve.ripple",
        chord: "Shift+Delete",
        commandId: VIDEO_EDITING_COMMAND_IDS.rippleDelete,
      },
      {
        id: "ve.undo",
        chord: "Ctrl+Z",
        commandId: VIDEO_EDITING_COMMAND_IDS.undo,
      },
      {
        id: "ve.redo",
        chord: "Ctrl+Shift+Z",
        commandId: VIDEO_EDITING_COMMAND_IDS.redo,
      },
      {
        id: "ve.play",
        chord: "Space",
        commandId: VIDEO_EDITING_COMMAND_IDS.playPause,
      },
    ];

    for (const s of shortcuts) {
      if (!shell.shortcuts.get(s.id)) {
        shell.shortcuts.bind(s);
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

    ensureEditingCapability(kernel);

    const registrations: Array<[string, () => unknown]> = [
      [VIDEO_EDITING_SERVICE_IDS.workspace, () => workspace],
      [VIDEO_EDITING_SERVICE_IDS.timelineWorkspace, () => timelineWorkspace],
      [VIDEO_EDITING_SERVICE_IDS.mediaBin, () => mediaBin],
      [VIDEO_EDITING_SERVICE_IDS.undoRedo, () => undoRedo],
      [VIDEO_EDITING_SERVICE_IDS.verification, () => verification],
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
      events.publish("video-editing.booted", {
        version: VIDEO_EDITING_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Video Editing Workspace is not booted");
      }
      if (timelineWorkspace.getSession()) {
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
          tracks.addTrack({ id: `${session.timelineId}-V1`, name: "V1", kind: "video" });
          tracks.addTrack({ id: `${session.timelineId}-A1`, name: "A1", kind: "audio" });
        }
      }

      mediaBin.refresh(input.projectId);
      preview.refresh(0);
      inspector.refresh(clips.getSelection());
      shell.accessibility.announce("Video editing session opened", "polite");
      return session;
    },

    closeSession() {
      if (autosave?.isDirty()) {
        autosave.saveNow("session close");
      }
      timelineWorkspace.close();
      activeSessionId = "";
      activeTimelineId = "";
      activeProjectId = "";
    },
  };

  return workspace;
}

function ensureEditingCapability(kernel: StudioKernel): void {
  const has = kernel.modules
    .list()
    .some((m) => m.capabilities.some((c) => c.id === "video-editing-workspace"));
  if (has) {
    return;
  }
  if (!kernel.modules.has("M2")) {
    kernel.modules.register({
      id: "M2",
      name: "Video Editing Workspace",
      role: "Timeline editing workspace V1",
      status: "kernel",
      capabilities: [
        {
          id: "video-editing-workspace",
          description:
            "Headless video editing workspace: tracks/clips/tools/panels (Sprint 18)",
        },
      ],
    });
  }
}
