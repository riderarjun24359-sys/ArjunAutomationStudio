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
  createAudioA11y,
  type AudioA11y,
} from "./accessibility/a11y.js";
import {
  createAudioTimeline,
  type AudioTimeline,
  type AudioTimelineSession,
} from "./audio-timeline/audio-timeline.js";
import {
  createAutosaveStore,
  type AutosaveStore,
} from "./autosave/autosave.js";
import {
  createAudioClipManager,
  type AudioClipManager,
} from "./clip-manager/audio-clip-manager.js";
import {
  createClipGainService,
  type ClipGainService,
} from "./clip-gain/clip-gain.js";
import {
  createEffectsGraph,
  type EffectsGraph,
} from "./dsp-graph/dsp-graph.js";
import {
  createExportPresetsRegistry,
  type ExportPresetsRegistry,
} from "./export-presets/export-presets.js";
import {
  createFadesService,
  type FadesService,
} from "./fades/fades.js";
import {
  createAudioKeyboard,
  type AudioKeyboard,
} from "./keyboard/keyboard.js";
import {
  createMasterBus,
  type MasterBus,
} from "./master-bus/master-bus.js";
import {
  createLoudnessMeter,
  createPeakMeter,
  type LoudnessMeter,
  type PeakMeter,
} from "./meters/meters.js";
import {
  createMixerPanelController,
  type MixerPanelController,
} from "./mixer/mixer-panel.js";
import {
  createMultiTrackManager,
  type MultiTrackManager,
} from "./multi-track/multi-track.js";
import {
  createMuteSoloService,
  type MuteSoloService,
} from "./mute-solo/mute-solo.js";
import {
  createPanControls,
  type PanControls,
} from "./pan-controls/pan-controls.js";
import {
  createRecordingEngine,
  type RecordingEngine,
} from "./recording-engine/recording-engine.js";
import {
  createRecoveryStore,
  type RecoveryStore,
} from "./recovery/recovery.js";
import {
  createSilenceDetectionService,
  type SilenceDetectionService,
} from "./silence-detection/silence-detection.js";
import {
  createSplitTool,
  type SplitTool,
} from "./split-tool/split-tool.js";
import {
  createTrimTool,
  type TrimTool,
} from "./trim-tool/trim-tool.js";
import {
  AUDIO_EDITING_COMMAND_IDS,
  AUDIO_EDITING_PANEL_IDS,
  AUDIO_EDITING_RELEASE_FLAG,
  AUDIO_EDITING_SERVICE_IDS,
  AUDIO_EDITING_VERSION,
  type AudioEditingLifecycle,
} from "./types.js";
import {
  createUndoRedoStack,
  type UndoRedoStack,
} from "./undo-redo/undo-redo.js";
import {
  createAudioVersionHistoryBridge,
  type AudioVersionHistoryBridge,
} from "./version-history/version-history.js";
import {
  createVolumeAutomationService,
  type VolumeAutomationService,
} from "./volume-automation/volume-automation.js";
import {
  createWorkspaceVerification,
  type WorkspaceVerification,
} from "./workspace-verification/workspace-verification.js";

export interface AudioWorkspaceOptions {
  readonly kernel?: StudioKernel;
  readonly shell?: StudioShell;
  readonly foundation?: ProjectAssetFoundation;
  readonly mediaEngine?: MediaEngine;
  readonly collaboration?: CollaborationFoundation;
  readonly seedDefaults?: boolean;
  readonly autosaveIntervalMs?: number;
  readonly backupIntervalMs?: number;
}

export interface OpenAudioSessionInput {
  readonly sessionId: string;
  readonly workspaceId?: string;
  readonly projectId: string;
  readonly timelineId: string;
  readonly timelineName?: string;
  readonly sampleRateHz?: number;
  readonly createDefaultTracks?: boolean;
}

export interface AudioWorkspace {
  readonly version: string;
  readonly lifecycle: AudioEditingLifecycle;
  readonly kernel: StudioKernel;
  readonly shell: StudioShell;
  readonly foundation: ProjectAssetFoundation;
  readonly mediaEngine: MediaEngine;
  readonly collaboration?: CollaborationFoundation;
  readonly audioTimeline: AudioTimeline;
  readonly tracks: MultiTrackManager;
  readonly clips: AudioClipManager;
  readonly recording: RecordingEngine;
  readonly trim: TrimTool;
  readonly split: SplitTool;
  readonly fades: FadesService;
  readonly clipGain: ClipGainService;
  readonly silence: SilenceDetectionService;
  readonly mixer: MixerPanelController;
  readonly automation: VolumeAutomationService;
  readonly pan: PanControls;
  readonly muteSolo: MuteSoloService;
  readonly master: MasterBus;
  readonly peakMeter: PeakMeter;
  readonly loudnessMeter: LoudnessMeter;
  readonly effects: EffectsGraph;
  readonly versions: AudioVersionHistoryBridge;
  readonly undoRedo: UndoRedoStack;
  readonly autosave: AutosaveStore;
  readonly recovery: RecoveryStore;
  readonly exportPresets: ExportPresetsRegistry;
  readonly keyboard: AudioKeyboard;
  readonly a11y: AudioA11y;
  readonly verification: WorkspaceVerification;
  boot(): void;
  shutdown(reason?: string): void;
  openSession(input: OpenAudioSessionInput): AudioTimelineSession;
  closeSession(): void;
  verify(): ReturnType<WorkspaceVerification["verify"]>;
}

/**
 * Audio Workspace — composition root (Release 0.2).
 * Headless professional audio workspace engine + workspace shell wiring.
 * Optional collaboration is read-only; no multi-user edit sync.
 */
export function createAudioWorkspace(
  options: AudioWorkspaceOptions = {},
): AudioWorkspace {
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

  let lifecycle: AudioEditingLifecycle = "created";
  let activeSessionId = "";
  let activeTimelineId = "";
  let activeProjectId = "";
  let activeWorkspaceId = "";

  const undoRedo = createUndoRedoStack({
    events,
    sessionId: () => activeSessionId,
  });

  const audioTimeline = createAudioTimeline({
    events,
    timelineModel: mediaEngine.timeline,
  });

  const keyboard = createAudioKeyboard();
  const a11y = createAudioA11y();
  const verification = createWorkspaceVerification();
  const versions = createAudioVersionHistoryBridge({
    events,
    assets: foundation.assets,
    versions: foundation.versions,
  });
  const loudnessMeter = createLoudnessMeter({
    events,
    sessionId: () => activeSessionId,
  });

  const trackVolumes = new Map<string, number>();

  let tracks!: MultiTrackManager;
  let clips!: AudioClipManager;
  let recording!: RecordingEngine;
  let trim!: TrimTool;
  let split!: SplitTool;
  let fades!: FadesService;
  let clipGain!: ClipGainService;
  let silence!: SilenceDetectionService;
  let mixer!: MixerPanelController;
  let automation!: VolumeAutomationService;
  let pan!: PanControls;
  let muteSolo!: MuteSoloService;
  let master!: MasterBus;
  let peakMeter!: PeakMeter;
  let effects!: EffectsGraph;
  let autosave!: AutosaveStore;
  let recovery!: RecoveryStore;
  let exportPresets!: ExportPresetsRegistry;

  function markDirty(): void {
    autosave?.markDirty();
  }

  function getTrackVolumeDb(trackId: string): number {
    return trackVolumes.get(trackId) ?? 0;
  }

  function setTrackVolumeDb(trackId: string, volumeDb: number): void {
    const clamped = Math.max(-60, Math.min(24, volumeDb));
    const prev = trackVolumes.get(trackId) ?? 0;
    trackVolumes.set(trackId, clamped);
    markDirty();
    undoRedo.pushApplied({
      id: `cmd-tvol-${trackId}-${Date.now()}`,
      label: `Track volume ${trackId}`,
      execute: () => {
        trackVolumes.set(trackId, clamped);
        markDirty();
      },
      undo: () => {
        trackVolumes.set(trackId, prev);
        markDirty();
      },
    });
  }

  function wireSessionControllers(session: AudioTimelineSession): void {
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

    tracks = createMultiTrackManager({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    clips = createAudioClipManager({
      events,
      timeline: mediaEngine.timeline,
      timelineId: () => activeTimelineId,
      sessionId: () => activeSessionId,
      tracks,
      undoRedo,
      markDirty,
    });

    recording = createRecordingEngine({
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

    fades = createFadesService({
      events,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    clipGain = createClipGainService({
      events,
      sessionId: () => activeSessionId,
      fades,
      undoRedo,
      markDirty,
    });

    silence = createSilenceDetectionService({
      events,
      sessionId: () => activeSessionId,
    });

    pan = createPanControls({
      events,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    muteSolo = createMuteSoloService({
      events,
      sessionId: () => activeSessionId,
      tracks,
    });

    master = createMasterBus({
      events,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    automation = createVolumeAutomationService({
      events,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    peakMeter = createPeakMeter({
      events,
      sessionId: () => activeSessionId,
      muteSolo,
      master,
      automation,
      getTrackVolumeDb,
    });

    mixer = createMixerPanelController({
      events,
      sessionId: () => activeSessionId,
      tracks,
      muteSolo,
      pan,
      master,
      getTrackVolumeDb,
      setTrackVolumeDb,
    });

    effects = createEffectsGraph({
      events,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    exportPresets = createExportPresetsRegistry({
      events,
      exportQueue: foundation.exportQueue,
      sessionId: () => activeSessionId,
    });

    audioTimeline.bindControllers({ tracks, clips });
    recovery.checkpoint("session", "session open");
  }

  function registerShellIntegration(workspaceId: string): void {
    activeWorkspaceId = workspaceId;
    if (!shell.workspaces.has(workspaceId)) {
      shell.workspaces.create({
        id: workspaceId,
        name: "Audio Editing",
        kind: "audio-editing",
        metadata: { release: "0.2" },
      });
    }

    shell.multiWorkspace.open(workspaceId);
    shell.multiWorkspace.switchTo(workspaceId);

    shell.layout.ensure(workspaceId, "slot-audio-timeline");
    const leaves = shell.layout.listLeaves(workspaceId);
    const rootLeaf = leaves[0];
    if (rootLeaf) {
      shell.layout.split(
        workspaceId,
        rootLeaf.id,
        "horizontal",
        "slot-audio-mixer",
        0.3,
      );
      const afterMixer = shell.layout.listLeaves(workspaceId);
      const timelineLeaf = afterMixer.find(
        (l) => l.panelSlotId === "slot-audio-timeline",
      );
      if (timelineLeaf) {
        shell.layout.split(
          workspaceId,
          timelineLeaf.id,
          "vertical",
          "slot-audio-media-bin",
          0.25,
        );
      }
      const afterBin = shell.layout.listLeaves(workspaceId);
      const mixerLeaf = afterBin.find(
        (l) => l.panelSlotId === "slot-audio-mixer",
      );
      if (mixerLeaf) {
        shell.layout.split(
          workspaceId,
          mixerLeaf.id,
          "vertical",
          "slot-audio-effects",
          0.55,
        );
      }
      const afterFx = shell.layout.listLeaves(workspaceId);
      const fxLeaf = afterFx.find(
        (l) => l.panelSlotId === "slot-audio-effects",
      );
      if (fxLeaf) {
        shell.layout.split(
          workspaceId,
          fxLeaf.id,
          "vertical",
          "slot-audio-inspector",
          0.5,
        );
      }
    }

    const panels: Array<{ id: string; title: string; slotId: string }> = [
      {
        id: AUDIO_EDITING_PANEL_IDS.mediaBin,
        title: "Audio Media",
        slotId: "slot-audio-media-bin",
      },
      {
        id: AUDIO_EDITING_PANEL_IDS.timeline,
        title: "Audio Timeline",
        slotId: "slot-audio-timeline",
      },
      {
        id: AUDIO_EDITING_PANEL_IDS.mixer,
        title: "Mixer",
        slotId: "slot-audio-mixer",
      },
      {
        id: AUDIO_EDITING_PANEL_IDS.effects,
        title: "Effects",
        slotId: "slot-audio-effects",
      },
      {
        id: AUDIO_EDITING_PANEL_IDS.inspector,
        title: "Inspector",
        slotId: "slot-audio-inspector",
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
    shell.panels.focus(workspaceId, AUDIO_EDITING_PANEL_IDS.timeline);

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
        id: AUDIO_EDITING_COMMAND_IDS.trim,
        title: "Trim Clip",
        keywords: ["trim", "in", "out"],
        handler: () => {
          const sel = clips.getSelection().clipIds[0];
          if (!sel) {
            return;
          }
          a11y.announceOp(shell, "trim", `Ready for ${sel}`, "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.split,
        title: "Split Clip",
        keywords: ["split", "razor", "cut"],
        handler: () => {
          const sel = clips.getSelection().clipIds;
          if (sel.length === 0) {
            return;
          }
          const clip = clips.get(sel[0]!);
          if (!clip) {
            return;
          }
          const at =
            clip.startMs + (clip.outPointMs - clip.inPointMs) / 2;
          split.splitSelected(at, sel);
          a11y.announceOp(shell, "split", "Split applied", "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.fadeIn,
        title: "Fade In",
        keywords: ["fade", "in"],
        handler: () => {
          const sel = clips.getSelection().clipIds[0];
          if (!sel) {
            return;
          }
          fades.fadeIn(sel, 250);
          a11y.announceOp(shell, "fade-in", "250ms", "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.fadeOut,
        title: "Fade Out",
        keywords: ["fade", "out"],
        handler: () => {
          const sel = clips.getSelection().clipIds[0];
          if (!sel) {
            return;
          }
          fades.fadeOut(sel, 250);
          a11y.announceOp(shell, "fade-out", "250ms", "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.crossfade,
        title: "Crossfade",
        keywords: ["crossfade", "fade"],
        handler: () => {
          const sel = clips.getSelection().clipIds;
          if (sel.length < 2) {
            return;
          }
          fades.crossfade(sel[0]!, sel[1]!, 200);
          a11y.announceOp(shell, "crossfade", "200ms", "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.clipGain,
        title: "Clip Gain",
        keywords: ["gain", "volume"],
        handler: () => {
          const sel = clips.getSelection().clipIds[0];
          if (!sel) {
            return;
          }
          clipGain.adjustGainDb(sel, -3);
          a11y.announceOp(shell, "clip-gain", "-3 dB", "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.detectSilence,
        title: "Detect Silence",
        keywords: ["silence", "detect"],
        handler: () => {
          silence.detectFromStub("stub-media", 5_000, "speech");
          a11y.announceOp(shell, "silence", "Detected", "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.undo,
        title: "Undo",
        keywords: ["undo"],
        handler: () => {
          undoRedo.undo();
          a11y.announceOp(shell, "undo", undefined, "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.redo,
        title: "Redo",
        keywords: ["redo"],
        handler: () => {
          undoRedo.redo();
          a11y.announceOp(shell, "redo", undefined, "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.mute,
        title: "Toggle Mute",
        keywords: ["mute"],
        handler: () => {
          const trackId =
            clips.getSelection().trackIds[0] ?? tracks.list()[0]?.id;
          if (!trackId) {
            return;
          }
          muteSolo.toggleMute(trackId);
          a11y.announceOp(shell, "mute", trackId, "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.solo,
        title: "Toggle Solo",
        keywords: ["solo"],
        handler: () => {
          const trackId =
            clips.getSelection().trackIds[0] ?? tracks.list()[0]?.id;
          if (!trackId) {
            return;
          }
          muteSolo.toggleSolo(trackId);
          a11y.announceOp(shell, "solo", trackId, "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.recordStart,
        title: "Start Recording",
        keywords: ["record", "capture"],
        handler: () => {
          const trackId = tracks.list()[0]?.id;
          if (!trackId) {
            return;
          }
          const rec = recording.arm(trackId);
          recording.start(rec.id);
          a11y.announceOp(shell, "record-start", trackId, "assertive");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.recordStop,
        title: "Stop Recording",
        keywords: ["record", "stop"],
        handler: () => {
          const active = recording.list().find((r) => r.status === "recording");
          if (!active) {
            return;
          }
          recording.stop(active.id);
          a11y.announceOp(shell, "record-stop", active.id, "assertive");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.autosaveNow,
        title: "Autosave Now",
        keywords: ["save", "autosave"],
        handler: () => {
          autosave.saveNow("manual autosave");
          a11y.announceOp(shell, "autosave", "Saved", "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.exportPreset,
        title: "Export WAV Preset",
        keywords: ["export", "wav", "preset"],
        handler: () => {
          exportPresets.enqueueExport({
            presetId: "wav-48k-24",
            projectId: activeProjectId,
            timelineId: activeTimelineId,
          });
          a11y.announceOp(shell, "export", "WAV queued", "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.normalize,
        title: "Normalize",
        keywords: ["normalize", "loudness"],
        handler: () => {
          const trackId = tracks.list()[0]?.id ?? "master";
          effects.normalize(trackId, -1);
          a11y.announceOp(shell, "normalize", "-1 dB", "polite");
        },
      },
      {
        id: AUDIO_EDITING_COMMAND_IDS.restoreSession,
        title: "Restore Last Session",
        keywords: ["restore", "recovery"],
        handler: () => {
          const latest = recovery.latest("session") ?? recovery.latest();
          if (!latest) {
            return;
          }
          recovery.restore(latest.snapshot.id);
          a11y.announceOp(shell, "restore", latest.snapshot.id, "assertive");
        },
      },
    ];

    for (const cmd of cmds) {
      if (!shell.commands.get(cmd.id)) {
        shell.commands.register({
          id: cmd.id,
          title: cmd.title,
          category: "audio-editing",
          keywords: cmd.keywords,
          handler: cmd.handler,
        });
      }
    }
  }

  function registerKernelIntegration(): void {
    if (!kernel.featureFlags.has(AUDIO_EDITING_RELEASE_FLAG)) {
      kernel.featureFlags.define({
        key: AUDIO_EDITING_RELEASE_FLAG,
        description: "Professional Audio Workspace Release 0.2",
        defaultEnabled: true,
      });
    }
    if (!kernel.featureFlags.has("audio-editing.workspace")) {
      kernel.featureFlags.define({
        key: "audio-editing.workspace",
        description: "Audio Editing Workspace",
        defaultEnabled: true,
      });
    }

    ensureAudioCapability(kernel);

    const registrations: Array<[string, () => unknown]> = [
      [AUDIO_EDITING_SERVICE_IDS.workspace, () => workspace],
      [AUDIO_EDITING_SERVICE_IDS.audioTimeline, () => audioTimeline],
      [AUDIO_EDITING_SERVICE_IDS.undoRedo, () => undoRedo],
      [AUDIO_EDITING_SERVICE_IDS.verification, () => verification],
      [AUDIO_EDITING_SERVICE_IDS.keyboard, () => keyboard],
      [AUDIO_EDITING_SERVICE_IDS.a11y, () => a11y],
      [AUDIO_EDITING_SERVICE_IDS.versionHistory, () => versions],
      [AUDIO_EDITING_SERVICE_IDS.loudnessMeter, () => loudnessMeter],
    ];

    for (const [id, factory] of registrations) {
      if (!kernel.services.has(id)) {
        kernel.services.register({ id, factory, singleton: true });
        events.publish("service.registered", { serviceId: id });
      }
    }

    if (!kernel.health.listComponents().includes("audio-editing")) {
      kernel.health.register("audio-editing", () => {
        const healthy = lifecycle === "booted" || lifecycle === "created";
        return {
          componentId: "audio-editing",
          status: healthy ? "healthy" : "unhealthy",
          message: healthy ? "ok" : "not available",
          checkedAt: new Date(),
          details: {
            lifecycle,
            sessionId: activeSessionId || undefined,
            release02: kernel.featureFlags.isEnabled(AUDIO_EDITING_RELEASE_FLAG),
          },
        };
      });
    }
  }

  const workspace: AudioWorkspace = {
    version: AUDIO_EDITING_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    shell,
    foundation,
    mediaEngine,
    ...(collaboration !== undefined ? { collaboration } : {}),
    audioTimeline,
    get tracks() {
      return tracks;
    },
    get clips() {
      return clips;
    },
    get recording() {
      return recording;
    },
    get trim() {
      return trim;
    },
    get split() {
      return split;
    },
    get fades() {
      return fades;
    },
    get clipGain() {
      return clipGain;
    },
    get silence() {
      return silence;
    },
    get mixer() {
      return mixer;
    },
    get automation() {
      return automation;
    },
    get pan() {
      return pan;
    },
    get muteSolo() {
      return muteSolo;
    },
    get master() {
      return master;
    },
    get peakMeter() {
      return peakMeter;
    },
    loudnessMeter,
    get effects() {
      return effects;
    },
    versions,
    undoRedo,
    get autosave() {
      return autosave;
    },
    get recovery() {
      return recovery;
    },
    get exportPresets() {
      return exportPresets;
    },
    keyboard,
    a11y,
    verification,

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Audio Workspace already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error(
          "Audio Workspace has been shut down; create a new instance",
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
      events.publish("audio-editing.booted", {
        version: AUDIO_EDITING_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Audio Workspace is not booted");
      }
      if (audioTimeline.getSession()) {
        recovery?.checkpoint("session", "shutdown");
        audioTimeline.close();
      }
      events.publish(
        "audio-editing.shutdown",
        reason ? { reason } : {},
      );
      lifecycle = "shutdown";
    },

    openSession(input) {
      if (lifecycle !== "booted") {
        throw new Error("Boot Audio Workspace before opening a session");
      }
      if (!kernel.featureFlags.isEnabled(AUDIO_EDITING_RELEASE_FLAG)) {
        throw new Error(
          `Feature flag ${AUDIO_EDITING_RELEASE_FLAG} is disabled`,
        );
      }
      const workspaceId = input.workspaceId ?? `ae-ws-${input.sessionId}`;
      registerShellIntegration(workspaceId);

      const session = audioTimeline.open({
        sessionId: input.sessionId,
        workspaceId,
        projectId: input.projectId,
        timelineId: input.timelineId,
        ...(input.timelineName !== undefined
          ? { timelineName: input.timelineName }
          : {}),
        ...(input.sampleRateHz !== undefined
          ? { sampleRateHz: input.sampleRateHz }
          : {}),
      });

      wireSessionControllers(session);
      undoRedo.clear();
      trackVolumes.clear();

      if (input.createDefaultTracks !== false) {
        if (tracks.list().length === 0) {
          tracks.addTrack({
            id: `${session.timelineId}-A1`,
            name: "A1",
          });
          tracks.addTrack({
            id: `${session.timelineId}-A2`,
            name: "A2",
          });
        }
      }

      versions.recordSessionVersion({
        projectId: input.projectId,
        timelineId: input.timelineId,
        label: "session-open",
        note: "Audio workspace session opened",
      });

      a11y.announceOp(
        shell,
        "session-open",
        "Professional audio workspace session opened",
        "polite",
      );
      return session;
    },

    closeSession() {
      if (autosave?.isDirty()) {
        try {
          autosave.saveNow("session close");
        } catch {
          // best-effort
        }
      }
      recovery?.checkpoint("session", "session close");
      audioTimeline.close();
      activeSessionId = "";
      activeTimelineId = "";
      activeProjectId = "";
      activeWorkspaceId = "";
    },

    verify() {
      return verification.verify({
        version: AUDIO_EDITING_VERSION,
        lifecycle,
        kernel,
        shell,
        listSessionWorkspaceId: () => activeWorkspaceId || undefined,
      });
    },
  };

  return workspace;
}

function ensureAudioCapability(kernel: StudioKernel): void {
  if (kernel.modules.has("M3")) {
    return;
  }
  kernel.modules.register({
    id: "M3",
    name: "Audio Editing Workspace",
    role: "Professional audio workspace Release 0.2",
    status: "kernel",
    capabilities: [
      {
        id: "audio-editing-workspace",
        description:
          "Headless audio workspace: multi-track timeline, recording, mix, effects",
      },
      {
        id: "audio-editing-workspace-release-0.2",
        description:
          "Professional Audio Workspace: editing, mixing, effects stubs, export presets (Release 0.2)",
      },
    ],
  });
}

/** Alias matching mission naming */
export const createAudioEditingWorkspace = createAudioWorkspace;
