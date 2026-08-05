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
  createDesignA11y,
  type DesignA11y,
} from "./accessibility/a11y.js";
import {
  createAlignmentService,
  type AlignmentService,
} from "./alignment/alignment.js";
import {
  createArtboardsService,
  type ArtboardsService,
} from "./artboards/artboards.js";
import {
  createAssetLibrary,
  type AssetLibrary,
} from "./asset-library/asset-library.js";
import {
  createAutosaveStore,
  type AutosaveStore,
} from "./autosave/autosave.js";
import {
  createBooleanOpsService,
  type BooleanOpsService,
} from "./boolean-ops/boolean-ops.js";
import {
  createBrandKitsRegistry,
  type BrandKitsRegistry,
} from "./brand-kits/brand-kits.js";
import {
  createBrushTool,
  type BrushTool,
} from "./brush-tool/brush-tool.js";
import {
  createColorPicker,
  type ColorPicker,
} from "./color-picker/color-picker.js";
import {
  createComponentLibrary,
  type ComponentLibrary,
} from "./component-library/component-library.js";
import {
  createDistributionService,
  type DistributionService,
} from "./distribution/distribution.js";
import {
  createDesignDocument,
  type DesignDocument,
  type DesignDocumentSession,
} from "./document-model/document-model.js";
import {
  createEraserTool,
  type EraserTool,
} from "./eraser/eraser.js";
import {
  createExportPresetsRegistry,
  type ExportPresetsRegistry,
} from "./export-presets/export-presets.js";
import {
  createGradientsLibrary,
  type GradientsLibrary,
} from "./gradients/gradients.js";
import {
  createGroupService,
  type GroupService,
} from "./group/group.js";
import {
  createIconsLibrary,
  type IconsLibrary,
} from "./icons/icons.js";
import {
  createIllustrationsLibrary,
  type IllustrationsLibrary,
} from "./illustrations/illustrations.js";
import {
  createInfiniteCanvas,
  type InfiniteCanvas,
} from "./infinite-canvas/infinite-canvas.js";
import {
  createDesignKeyboard,
  type DesignKeyboard,
} from "./keyboard/keyboard.js";
import {
  createLayersPanel,
  type LayersPanel,
} from "./layers-panel/layers-panel.js";
import {
  createPagesManager,
  type PagesManager,
} from "./pages-manager/pages-manager.js";
import {
  createPatternLibrary,
  type PatternLibrary,
} from "./pattern-library/pattern-library.js";
import {
  createPenTool,
  type PenTool,
} from "./pen-tool/pen-tool.js";
import {
  createPencilTool,
  type PencilTool,
} from "./pencil-tool/pencil-tool.js";
import {
  createRecoveryStore,
  type RecoveryStore,
} from "./recovery/recovery.js";
import {
  createShapesTool,
  type ShapesTool,
} from "./shapes/shapes.js";
import {
  createSmartGuidesService,
  type SmartGuidesService,
} from "./smart-guides/smart-guides.js";
import {
  createSnappingService,
  type SnappingService,
} from "./snapping/snapping.js";
import {
  createTemplatesRegistry,
  type TemplatesRegistry,
} from "./templates/templates.js";
import {
  createTextTool,
  type TextTool,
} from "./text-tool/text-tool.js";
import {
  DESIGN_EDITING_COMMAND_IDS,
  DESIGN_EDITING_PANEL_IDS,
  DESIGN_EDITING_RELEASE_FLAG,
  DESIGN_EDITING_SERVICE_IDS,
  DESIGN_EDITING_VERSION,
  type ActiveTool,
  type DesignEditingLifecycle,
} from "./types.js";
import {
  createUndoRedoStack,
  type UndoRedoStack,
} from "./undo-redo/undo-redo.js";
import {
  createDesignVersionHistoryBridge,
  type DesignVersionHistoryBridge,
} from "./version-history/version-history.js";
import {
  createWorkspaceVerification,
  type WorkspaceVerification,
} from "./workspace-verification/workspace-verification.js";

export interface DesignWorkspaceOptions {
  readonly kernel?: StudioKernel;
  readonly shell?: StudioShell;
  readonly foundation?: ProjectAssetFoundation;
  readonly mediaEngine?: MediaEngine;
  readonly collaboration?: CollaborationFoundation;
  readonly seedDefaults?: boolean;
  readonly autosaveIntervalMs?: number;
  readonly backupIntervalMs?: number;
}

export interface OpenDesignSessionInput {
  readonly sessionId: string;
  readonly workspaceId?: string;
  readonly projectId: string;
  readonly documentId: string;
  readonly documentName?: string;
}

export interface DesignWorkspace {
  readonly version: string;
  readonly lifecycle: DesignEditingLifecycle;
  readonly kernel: StudioKernel;
  readonly shell: StudioShell;
  readonly foundation: ProjectAssetFoundation;
  readonly mediaEngine: MediaEngine;
  readonly collaboration?: CollaborationFoundation;
  readonly document: DesignDocument;
  readonly canvas: InfiniteCanvas;
  readonly layers: LayersPanel;
  readonly artboards: ArtboardsService;
  readonly pages: PagesManager;
  readonly assets: AssetLibrary;
  readonly components: ComponentLibrary;
  readonly shapes: ShapesTool;
  readonly pen: PenTool;
  readonly pencil: PencilTool;
  readonly brush: BrushTool;
  readonly eraser: EraserTool;
  readonly text: TextTool;
  readonly colorPicker: ColorPicker;
  readonly alignment: AlignmentService;
  readonly distribution: DistributionService;
  readonly smartGuides: SmartGuidesService;
  readonly snapping: SnappingService;
  readonly booleanOps: BooleanOpsService;
  readonly group: GroupService;
  readonly brandKits: BrandKitsRegistry;
  readonly icons: IconsLibrary;
  readonly illustrations: IllustrationsLibrary;
  readonly gradients: GradientsLibrary;
  readonly patterns: PatternLibrary;
  readonly exportPresets: ExportPresetsRegistry;
  readonly versions: DesignVersionHistoryBridge;
  readonly undoRedo: UndoRedoStack;
  readonly autosave: AutosaveStore;
  readonly recovery: RecoveryStore;
  readonly templates: TemplatesRegistry;
  readonly keyboard: DesignKeyboard;
  readonly a11y: DesignA11y;
  readonly verification: WorkspaceVerification;
  getActiveTool(): ActiveTool;
  setActiveTool(tool: ActiveTool): void;
  boot(): void;
  shutdown(reason?: string): void;
  openSession(input: OpenDesignSessionInput): DesignDocumentSession;
  closeSession(): void;
  verify(): ReturnType<WorkspaceVerification["verify"]>;
}

/**
 * Design Workspace — composition root (Release 0.3).
 * Headless professional design workspace engine + workspace shell wiring.
 * Vector document model + tools + panels; optional collaboration is read-only;
 * no multi-user edit sync.
 */
export function createDesignWorkspace(
  options: DesignWorkspaceOptions = {},
): DesignWorkspace {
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

  let lifecycle: DesignEditingLifecycle = "created";
  let activeSessionId = "";
  let activeDocumentId = "";
  let activeProjectId = "";
  let activeWorkspaceId = "";
  let activeTool: ActiveTool = "select";

  const undoRedo = createUndoRedoStack({
    events,
    sessionId: () => activeSessionId,
  });

  const document = createDesignDocument({ events });
  const keyboard = createDesignKeyboard();
  const a11y = createDesignA11y();
  const verification = createWorkspaceVerification();
  const versions = createDesignVersionHistoryBridge({
    events,
    assets: foundation.assets,
    versions: foundation.versions,
  });
  const colorPicker = createColorPicker({
    events,
    sessionId: () => activeSessionId,
  });
  const brandKits = createBrandKitsRegistry({
    events,
    sessionId: () => activeSessionId,
  });
  const icons = createIconsLibrary({
    events,
    sessionId: () => activeSessionId,
  });
  const illustrations = createIllustrationsLibrary({
    events,
    sessionId: () => activeSessionId,
  });
  const gradients = createGradientsLibrary({
    events,
    sessionId: () => activeSessionId,
  });
  const patterns = createPatternLibrary({
    events,
    sessionId: () => activeSessionId,
  });

  let canvas!: InfiniteCanvas;
  let layers!: LayersPanel;
  let artboards!: ArtboardsService;
  let pages!: PagesManager;
  let assets!: AssetLibrary;
  let components!: ComponentLibrary;
  let shapes!: ShapesTool;
  let pen!: PenTool;
  let pencil!: PencilTool;
  let brush!: BrushTool;
  let eraser!: EraserTool;
  let text!: TextTool;
  let alignment!: AlignmentService;
  let distribution!: DistributionService;
  let smartGuides!: SmartGuidesService;
  let snapping!: SnappingService;
  let booleanOps!: BooleanOpsService;
  let group!: GroupService;
  let autosave!: AutosaveStore;
  let recovery!: RecoveryStore;
  let exportPresets!: ExportPresetsRegistry;
  let templates!: TemplatesRegistry;

  function markDirty(): void {
    autosave?.markDirty();
  }

  function wireSessionControllers(session: DesignDocumentSession): void {
    activeSessionId = session.sessionId;
    activeDocumentId = session.documentId;
    activeProjectId = session.projectId;

    autosave = createAutosaveStore({
      events,
      document,
      documentId: () => activeDocumentId,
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
      document,
      documentId: () => activeDocumentId,
      sessionId: () => activeSessionId,
      projectId: () => activeProjectId,
      ...(options.backupIntervalMs !== undefined
        ? { backupIntervalMs: options.backupIntervalMs }
        : {}),
    });

    canvas = createInfiniteCanvas({
      events,
      sessionId: () => activeSessionId,
    });

    layers = createLayersPanel({
      events,
      document,
      sessionId: () => activeSessionId,
      markDirty,
    });

    artboards = createArtboardsService({
      events,
      document,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    pages = createPagesManager({
      events,
      document,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    assets = createAssetLibrary({
      events,
      assets: foundation.assets,
      sessionId: () => activeSessionId,
    });

    components = createComponentLibrary({
      events,
      document,
      sessionId: () => activeSessionId,
      markDirty,
    });

    shapes = createShapesTool({
      events,
      document,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    pen = createPenTool({
      events,
      document,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    pencil = createPencilTool({
      events,
      document,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    brush = createBrushTool({
      events,
      document,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    eraser = createEraserTool({
      events,
      document,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    text = createTextTool({
      events,
      document,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    alignment = createAlignmentService({
      document,
      undoRedo,
      markDirty,
    });

    distribution = createDistributionService({
      document,
      undoRedo,
      markDirty,
    });

    smartGuides = createSmartGuidesService({ document });
    snapping = createSnappingService({ smartGuides });

    booleanOps = createBooleanOpsService({
      events,
      document,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    group = createGroupService({
      events,
      document,
      sessionId: () => activeSessionId,
      undoRedo,
      markDirty,
    });

    exportPresets = createExportPresetsRegistry({
      events,
      exportQueue: foundation.exportQueue,
      document,
      sessionId: () => activeSessionId,
    });

    templates = createTemplatesRegistry({
      events,
      document,
      sessionId: () => activeSessionId,
      markDirty,
    });

    recovery.checkpoint("session", "session open");
  }

  function registerShellIntegration(workspaceId: string): void {
    activeWorkspaceId = workspaceId;
    if (!shell.workspaces.has(workspaceId)) {
      shell.workspaces.create({
        id: workspaceId,
        name: "Design Editing",
        kind: "design-editing",
        metadata: { release: "0.3" },
      });
    }

    shell.multiWorkspace.open(workspaceId);
    shell.multiWorkspace.switchTo(workspaceId);

    shell.layout.ensure(workspaceId, "slot-design-canvas");
    const leaves = shell.layout.listLeaves(workspaceId);
    const rootLeaf = leaves[0];
    if (rootLeaf) {
      shell.layout.split(
        workspaceId,
        rootLeaf.id,
        "horizontal",
        "slot-design-layers",
        0.22,
      );
      const afterLayers = shell.layout.listLeaves(workspaceId);
      const canvasLeaf = afterLayers.find(
        (l) => l.panelSlotId === "slot-design-canvas",
      );
      if (canvasLeaf) {
        shell.layout.split(
          workspaceId,
          canvasLeaf.id,
          "vertical",
          "slot-design-pages",
          0.18,
        );
      }
      const afterPages = shell.layout.listLeaves(workspaceId);
      const layersLeaf = afterPages.find(
        (l) => l.panelSlotId === "slot-design-layers",
      );
      if (layersLeaf) {
        shell.layout.split(
          workspaceId,
          layersLeaf.id,
          "vertical",
          "slot-design-assets",
          0.5,
        );
      }
      const afterAssets = shell.layout.listLeaves(workspaceId);
      const assetsLeaf = afterAssets.find(
        (l) => l.panelSlotId === "slot-design-assets",
      );
      if (assetsLeaf) {
        shell.layout.split(
          workspaceId,
          assetsLeaf.id,
          "vertical",
          "slot-design-components",
          0.5,
        );
      }
      const afterComp = shell.layout.listLeaves(workspaceId);
      const canvasAgain = afterComp.find(
        (l) => l.panelSlotId === "slot-design-canvas",
      );
      if (canvasAgain) {
        shell.layout.split(
          workspaceId,
          canvasAgain.id,
          "horizontal",
          "slot-design-inspector",
          0.72,
        );
      }
    }

    const panels: Array<{ id: string; title: string; slotId: string }> = [
      {
        id: DESIGN_EDITING_PANEL_IDS.pages,
        title: "Pages",
        slotId: "slot-design-pages",
      },
      {
        id: DESIGN_EDITING_PANEL_IDS.layers,
        title: "Layers",
        slotId: "slot-design-layers",
      },
      {
        id: DESIGN_EDITING_PANEL_IDS.canvas,
        title: "Canvas",
        slotId: "slot-design-canvas",
      },
      {
        id: DESIGN_EDITING_PANEL_IDS.assets,
        title: "Assets",
        slotId: "slot-design-assets",
      },
      {
        id: DESIGN_EDITING_PANEL_IDS.components,
        title: "Components",
        slotId: "slot-design-components",
      },
      {
        id: DESIGN_EDITING_PANEL_IDS.inspector,
        title: "Inspector",
        slotId: "slot-design-inspector",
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
    shell.panels.focus(workspaceId, DESIGN_EDITING_PANEL_IDS.canvas);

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
        id: DESIGN_EDITING_COMMAND_IDS.selectTool,
        title: "Select Tool",
        keywords: ["select", "move"],
        handler: () => {
          activeTool = "select";
          a11y.announceOp(shell, "select-tool", undefined, "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.penTool,
        title: "Pen Tool",
        keywords: ["pen", "path", "bezier"],
        handler: () => {
          activeTool = "pen";
          a11y.announceOp(shell, "pen", "Active", "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.pencilTool,
        title: "Pencil Tool",
        keywords: ["pencil", "freehand"],
        handler: () => {
          activeTool = "pencil";
          a11y.announceOp(shell, "pencil", "Active", "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.brushTool,
        title: "Brush Tool",
        keywords: ["brush", "paint"],
        handler: () => {
          activeTool = "brush";
          a11y.announceOp(shell, "brush", "Active", "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.eraserTool,
        title: "Eraser",
        keywords: ["eraser", "delete"],
        handler: () => {
          activeTool = "eraser";
          a11y.announceOp(shell, "eraser", "Active", "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.textTool,
        title: "Text Tool",
        keywords: ["text", "type"],
        handler: () => {
          activeTool = "text";
          a11y.announceOp(shell, "text", "Active", "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.shapeRect,
        title: "Rectangle Shape",
        keywords: ["shape", "rect", "rectangle"],
        handler: () => {
          activeTool = "shape";
          shapes.create({
            id: `shape-${Date.now()}`,
            kind: "rect",
            x: 100,
            y: 100,
            width: 200,
            height: 120,
          });
          a11y.announceOp(shell, "shape", "Rectangle", "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.alignLeft,
        title: "Align Left",
        keywords: ["align", "left"],
        handler: () => {
          const ids = document.getSelection().nodeIds;
          if (ids.length >= 2) {
            alignment.align(ids, "left");
            a11y.announceOp(shell, "align", "left", "polite");
          }
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.alignCenter,
        title: "Align Center",
        keywords: ["align", "center"],
        handler: () => {
          const ids = document.getSelection().nodeIds;
          if (ids.length >= 2) {
            alignment.align(ids, "center");
            a11y.announceOp(shell, "align", "center", "polite");
          }
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.distributeH,
        title: "Distribute Horizontally",
        keywords: ["distribute", "horizontal"],
        handler: () => {
          const ids = document.getSelection().nodeIds;
          if (ids.length >= 3) {
            distribution.distributeHorizontal(ids);
            a11y.announceOp(shell, "align", "distribute-h", "polite");
          }
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.group,
        title: "Group",
        keywords: ["group"],
        handler: () => {
          const ids = document.getSelection().nodeIds;
          if (ids.length >= 2) {
            group.group({
              groupId: `group-${Date.now()}`,
              nodeIds: ids,
            });
            a11y.announceOp(shell, "group", undefined, "polite");
          }
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.ungroup,
        title: "Ungroup",
        keywords: ["ungroup"],
        handler: () => {
          const id = document.getSelection().nodeIds[0];
          if (!id) {
            return;
          }
          const node = document.getNode(id);
          if (node?.kind === "group") {
            group.ungroup(id);
            a11y.announceOp(shell, "ungroup", undefined, "polite");
          }
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.booleanUnion,
        title: "Boolean Union",
        keywords: ["boolean", "union"],
        handler: () => {
          const ids = document.getSelection().nodeIds;
          if (ids.length >= 2) {
            booleanOps.apply({
              resultId: `bool-${Date.now()}`,
              aId: ids[0]!,
              bId: ids[1]!,
              op: "union",
            });
            a11y.announceOp(shell, "boolean", "union", "polite");
          }
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.undo,
        title: "Undo",
        keywords: ["undo"],
        handler: () => {
          undoRedo.undo();
          a11y.announceOp(shell, "undo", undefined, "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.redo,
        title: "Redo",
        keywords: ["redo"],
        handler: () => {
          undoRedo.redo();
          a11y.announceOp(shell, "redo", undefined, "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.autosaveNow,
        title: "Autosave Now",
        keywords: ["save", "autosave"],
        handler: () => {
          autosave.saveNow("manual autosave");
          a11y.announceOp(shell, "autosave", "Saved", "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.exportPng,
        title: "Export PNG",
        keywords: ["export", "png"],
        handler: () => {
          exportPresets.enqueueExport({
            presetId: "png-2x",
            projectId: activeProjectId,
            documentId: activeDocumentId,
          });
          a11y.announceOp(shell, "export", "PNG queued", "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.exportSvg,
        title: "Export SVG",
        keywords: ["export", "svg"],
        handler: () => {
          exportPresets.enqueueExport({
            presetId: "svg-vector",
            projectId: activeProjectId,
            documentId: activeDocumentId,
          });
          a11y.announceOp(shell, "export", "SVG queued", "polite");
        },
      },
      {
        id: DESIGN_EDITING_COMMAND_IDS.restoreSession,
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
      {
        id: DESIGN_EDITING_COMMAND_IDS.applyTemplate,
        title: "Apply Social Square Template",
        keywords: ["template", "scaffold"],
        handler: () => {
          templates.apply("tpl-social-square");
          a11y.announceOp(shell, "template", "Social Square", "polite");
        },
      },
    ];

    for (const cmd of cmds) {
      if (!shell.commands.get(cmd.id)) {
        shell.commands.register({
          id: cmd.id,
          title: cmd.title,
          category: "design-editing",
          keywords: cmd.keywords,
          handler: cmd.handler,
        });
      }
    }
  }

  function registerKernelIntegration(): void {
    if (!kernel.featureFlags.has(DESIGN_EDITING_RELEASE_FLAG)) {
      kernel.featureFlags.define({
        key: DESIGN_EDITING_RELEASE_FLAG,
        description: "Professional Design Workspace Release 0.3",
        defaultEnabled: true,
      });
    }
    if (!kernel.featureFlags.has("design-editing.workspace")) {
      kernel.featureFlags.define({
        key: "design-editing.workspace",
        description: "Design Editing Workspace",
        defaultEnabled: true,
      });
    }

    ensureDesignCapability(kernel);

    const registrations: Array<[string, () => unknown]> = [
      [DESIGN_EDITING_SERVICE_IDS.workspace, () => workspace],
      [DESIGN_EDITING_SERVICE_IDS.document, () => document],
      [DESIGN_EDITING_SERVICE_IDS.undoRedo, () => undoRedo],
      [DESIGN_EDITING_SERVICE_IDS.verification, () => verification],
      [DESIGN_EDITING_SERVICE_IDS.keyboard, () => keyboard],
      [DESIGN_EDITING_SERVICE_IDS.a11y, () => a11y],
      [DESIGN_EDITING_SERVICE_IDS.versionHistory, () => versions],
      [DESIGN_EDITING_SERVICE_IDS.colorPicker, () => colorPicker],
    ];

    for (const [id, factory] of registrations) {
      if (!kernel.services.has(id)) {
        kernel.services.register({ id, factory, singleton: true });
        events.publish("service.registered", { serviceId: id });
      }
    }

    if (!kernel.health.listComponents().includes("design-editing")) {
      kernel.health.register("design-editing", () => {
        const healthy = lifecycle === "booted" || lifecycle === "created";
        return {
          componentId: "design-editing",
          status: healthy ? "healthy" : "unhealthy",
          message: healthy ? "ok" : "not available",
          checkedAt: new Date(),
          details: {
            lifecycle,
            sessionId: activeSessionId || undefined,
            release03: kernel.featureFlags.isEnabled(
              DESIGN_EDITING_RELEASE_FLAG,
            ),
          },
        };
      });
    }
  }

  const workspace: DesignWorkspace = {
    version: DESIGN_EDITING_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    shell,
    foundation,
    mediaEngine,
    ...(collaboration !== undefined ? { collaboration } : {}),
    document,
    get canvas() {
      return canvas;
    },
    get layers() {
      return layers;
    },
    get artboards() {
      return artboards;
    },
    get pages() {
      return pages;
    },
    get assets() {
      return assets;
    },
    get components() {
      return components;
    },
    get shapes() {
      return shapes;
    },
    get pen() {
      return pen;
    },
    get pencil() {
      return pencil;
    },
    get brush() {
      return brush;
    },
    get eraser() {
      return eraser;
    },
    get text() {
      return text;
    },
    colorPicker,
    get alignment() {
      return alignment;
    },
    get distribution() {
      return distribution;
    },
    get smartGuides() {
      return smartGuides;
    },
    get snapping() {
      return snapping;
    },
    get booleanOps() {
      return booleanOps;
    },
    get group() {
      return group;
    },
    brandKits,
    icons,
    illustrations,
    gradients,
    patterns,
    get exportPresets() {
      return exportPresets;
    },
    versions,
    undoRedo,
    get autosave() {
      return autosave;
    },
    get recovery() {
      return recovery;
    },
    get templates() {
      return templates;
    },
    keyboard,
    a11y,
    verification,

    getActiveTool() {
      return activeTool;
    },

    setActiveTool(tool) {
      activeTool = tool;
    },

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Design Workspace already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error(
          "Design Workspace has been shut down; create a new instance",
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
      events.publish("design-editing.booted", {
        version: DESIGN_EDITING_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Design Workspace is not booted");
      }
      if (document.getSession()) {
        recovery?.checkpoint("session", "shutdown");
        document.close();
      }
      events.publish(
        "design-editing.shutdown",
        reason ? { reason } : {},
      );
      lifecycle = "shutdown";
    },

    openSession(input) {
      if (lifecycle !== "booted") {
        throw new Error("Boot Design Workspace before opening a session");
      }
      if (!kernel.featureFlags.isEnabled(DESIGN_EDITING_RELEASE_FLAG)) {
        throw new Error(
          `Feature flag ${DESIGN_EDITING_RELEASE_FLAG} is disabled`,
        );
      }
      const workspaceId = input.workspaceId ?? `de-ws-${input.sessionId}`;
      registerShellIntegration(workspaceId);

      const session = document.open({
        sessionId: input.sessionId,
        workspaceId,
        projectId: input.projectId,
        documentId: input.documentId,
        ...(input.documentName !== undefined
          ? { documentName: input.documentName }
          : {}),
      });

      wireSessionControllers(session);
      undoRedo.clear();

      versions.recordSessionVersion({
        projectId: input.projectId,
        documentId: input.documentId,
        label: "session-open",
        note: "Design workspace session opened",
      });

      a11y.announceOp(
        shell,
        "session-open",
        "Professional design workspace session opened",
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
      document.close();
      activeSessionId = "";
      activeDocumentId = "";
      activeProjectId = "";
      activeWorkspaceId = "";
    },

    verify() {
      return verification.verify({
        version: DESIGN_EDITING_VERSION,
        lifecycle,
        kernel,
        shell,
        listSessionWorkspaceId: () => activeWorkspaceId || undefined,
      });
    },
  };

  return workspace;
}

function ensureDesignCapability(kernel: StudioKernel): void {
  if (kernel.modules.has("M4")) {
    return;
  }
  kernel.modules.register({
    id: "M4",
    name: "Design Editing Workspace",
    role: "Professional design workspace Release 0.3",
    status: "kernel",
    capabilities: [
      {
        id: "design-editing-workspace",
        description:
          "Headless design workspace: infinite canvas, layers, artboards, vector tools",
      },
      {
        id: "design-editing-workspace-release-0.3",
        description:
          "Professional Design Workspace: drawing, editing, assets, export, workflow (Release 0.3)",
      },
    ],
  });
}

/** Alias matching mission naming */
export const createDesignEditingWorkspace = createDesignWorkspace;
