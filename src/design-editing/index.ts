/**
 * Design Editing Workspace public API (Release 0.3 — Professional Design Workspace).
 * Conflicting factory/type names are aliased with Design* prefixes so package
 * `export *` does not collide with video-editing / audio-editing.
 */

export {
  createDesignWorkspace,
  createDesignEditingWorkspace,
  type OpenDesignSessionInput,
  type DesignWorkspace,
  type DesignWorkspaceOptions,
} from "./design-editing-workspace.js";

export {
  DESIGN_EDITING_COMMAND_IDS,
  DESIGN_EDITING_PANEL_IDS,
  DESIGN_EDITING_RELEASE_FLAG,
  DESIGN_EDITING_SERVICE_IDS,
  DESIGN_EDITING_VERSION,
  type ActiveTool,
  type Artboard,
  type AutosaveRecord as DesignAutosaveRecord,
  type BooleanOp,
  type BrandKit,
  type CameraState,
  type ColorRGBA,
  type DesignDocumentSnapshot,
  type DesignEditingLifecycle,
  type DesignNode,
  type DesignPage,
  type DesignSelection,
  type DesignTemplate,
  type ExportFormat,
  type ExportPreset as DesignExportPreset,
  type Fill,
  type NodeKind,
  type PathPoint,
  type RecoverySnapshot as DesignRecoverySnapshot,
  type Rect,
  type Stroke,
  type VerificationFinding as DesignVerificationFinding,
  type VerificationReport as DesignVerificationReport,
  type Vec2,
} from "./types.js";

export {
  createDesignDocument,
  type CreateNodeInput,
  type DesignDocument,
  type DesignDocumentSession,
} from "./document-model/document-model.js";

export {
  createInfiniteCanvas,
  type InfiniteCanvas,
} from "./infinite-canvas/infinite-canvas.js";

export {
  createLayersPanel,
  type LayerEntry,
  type LayersPanel,
} from "./layers-panel/layers-panel.js";

export {
  createArtboardsService,
  type ArtboardsService,
} from "./artboards/artboards.js";

export {
  createPagesManager,
  type PagesManager,
} from "./pages-manager/pages-manager.js";

export {
  createAssetLibrary,
  type AssetLibrary,
  type DesignAssetEntry,
} from "./asset-library/asset-library.js";

export {
  createComponentLibrary,
  type ComponentLibrary,
  type DesignComponent,
} from "./component-library/component-library.js";

export {
  createShapesTool,
  type ShapeKind,
  type ShapesTool,
} from "./shapes/shapes.js";

export {
  createPenTool,
  type PenTool,
} from "./pen-tool/pen-tool.js";

export {
  createPencilTool,
  type PencilTool,
} from "./pencil-tool/pencil-tool.js";

export {
  createBrushTool,
  type BrushTool,
} from "./brush-tool/brush-tool.js";

export {
  createEraserTool,
  type EraserTool,
} from "./eraser/eraser.js";

export {
  createTextTool,
  type TextTool,
} from "./text-tool/text-tool.js";

export {
  createColorPicker,
  type ColorPicker,
  type ColorPickerState,
} from "./color-picker/color-picker.js";

export {
  createAlignmentService,
  type AlignMode,
  type AlignmentService,
} from "./alignment/alignment.js";

export {
  createDistributionService,
  type DistributionService,
} from "./distribution/distribution.js";

export {
  createSmartGuidesService,
  type SmartGuide,
  type SmartGuidesService,
} from "./smart-guides/smart-guides.js";

export {
  createSnappingService as createDesignSnappingService,
  type SnappingService as DesignSnappingService,
} from "./snapping/snapping.js";

export {
  createBooleanOpsService,
  type BooleanOpsService,
} from "./boolean-ops/boolean-ops.js";

export {
  booleanAabb,
  polygonArea,
  rectPolygon,
  type AABB,
  type PolyPoint,
} from "./geometry/polygon-boolean.js";

export {
  createGroupService,
  type GroupService,
} from "./group/group.js";

export {
  createBrandKitsRegistry,
  type BrandKitsRegistry,
} from "./brand-kits/brand-kits.js";

export {
  createIconsLibrary,
  type IconEntry,
  type IconsLibrary,
} from "./icons/icons.js";

export {
  createIllustrationsLibrary,
  type IllustrationEntry,
  type IllustrationsLibrary,
} from "./illustrations/illustrations.js";

export {
  createGradientsLibrary,
  type GradientPreset,
  type GradientsLibrary,
} from "./gradients/gradients.js";

export {
  createPatternLibrary,
  type PatternEntry,
  type PatternLibrary,
} from "./pattern-library/pattern-library.js";

export {
  createExportPresetsRegistry as createDesignExportPresetsRegistry,
  type ExportArtifact,
  type ExportPresetsRegistry as DesignExportPresetsRegistry,
} from "./export-presets/export-presets.js";

export {
  createDesignVersionHistoryBridge,
  type DesignVersionHistoryBridge,
} from "./version-history/version-history.js";

export {
  createUndoRedoStack as createDesignUndoRedoStack,
  type EditCommand as DesignEditCommand,
  type UndoRedoStack as DesignUndoRedoStack,
} from "./undo-redo/undo-redo.js";

export {
  createAutosaveStore as createDesignAutosaveStore,
  type AutosaveStore as DesignAutosaveStore,
} from "./autosave/autosave.js";

export {
  createRecoveryStore as createDesignRecoveryStore,
  type RecoveryPayload as DesignRecoveryPayload,
  type RecoveryStore as DesignRecoveryStore,
} from "./recovery/recovery.js";

export {
  createTemplatesRegistry,
  type TemplatesRegistry,
} from "./templates/templates.js";

export {
  createDesignKeyboard,
  type DesignKeyboard,
  type ShortcutBindingSpec as DesignShortcutBindingSpec,
  type ShortcutConflict as DesignShortcutConflict,
  type ShortcutValidationResult as DesignShortcutValidationResult,
} from "./keyboard/keyboard.js";

export {
  createDesignA11y,
  type A11yAnnouncement as DesignA11yAnnouncement,
  type DesignA11y,
} from "./accessibility/a11y.js";

export {
  createWorkspaceVerification as createDesignWorkspaceVerification,
  type VerifiableDesignWorkspace,
  type WorkspaceVerification as DesignWorkspaceVerification,
} from "./workspace-verification/workspace-verification.js";

export {
  createAdvancedVectorEditing,
  createDesignTokenService,
  createResponsiveLayouts,
  type AdvancedVectorEditing,
  type DesignTokenService,
  type ResponsiveLayouts,
} from "./pro/index.js";
