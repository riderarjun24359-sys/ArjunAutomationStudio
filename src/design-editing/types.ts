/**
 * Shared Design Editing Workspace types (Release 0.3).
 * Headless professional design workspace — vector document model, not a pixel raster engine.
 */

export type DesignEditingLifecycle = "created" | "booted" | "shutdown";

/** Professional Design Workspace release version */
export const DESIGN_EDITING_VERSION = "0.3.0";

export const DESIGN_EDITING_RELEASE_FLAG = "design-editing.release.0.3" as const;

export const DESIGN_EDITING_SERVICE_IDS = {
  workspace: "design-editing.workspace",
  document: "design-editing.document",
  canvas: "design-editing.infinite-canvas",
  layers: "design-editing.layers-panel",
  artboards: "design-editing.artboards",
  pages: "design-editing.pages-manager",
  assets: "design-editing.asset-library",
  components: "design-editing.component-library",
  shapes: "design-editing.shapes",
  pen: "design-editing.pen-tool",
  pencil: "design-editing.pencil-tool",
  brush: "design-editing.brush-tool",
  eraser: "design-editing.eraser",
  text: "design-editing.text-tool",
  colorPicker: "design-editing.color-picker",
  alignment: "design-editing.alignment",
  distribution: "design-editing.distribution",
  smartGuides: "design-editing.smart-guides",
  snapping: "design-editing.snapping",
  booleanOps: "design-editing.boolean-ops",
  group: "design-editing.group",
  brandKits: "design-editing.brand-kits",
  icons: "design-editing.icons",
  illustrations: "design-editing.illustrations",
  gradients: "design-editing.gradients",
  patterns: "design-editing.pattern-library",
  exportPresets: "design-editing.export-presets",
  versionHistory: "design-editing.version-history",
  undoRedo: "design-editing.undo-redo",
  autosave: "design-editing.autosave",
  recovery: "design-editing.recovery",
  templates: "design-editing.templates",
  keyboard: "design-editing.keyboard",
  a11y: "design-editing.a11y",
  verification: "design-editing.verification",
} as const;

export const DESIGN_EDITING_PANEL_IDS = {
  layers: "panel.design-layers",
  canvas: "panel.design-canvas",
  assets: "panel.design-assets",
  components: "panel.design-components",
  pages: "panel.design-pages",
  inspector: "panel.design-inspector",
} as const;

export const DESIGN_EDITING_COMMAND_IDS = {
  selectTool: "design-editing.select-tool",
  penTool: "design-editing.pen-tool",
  pencilTool: "design-editing.pencil-tool",
  brushTool: "design-editing.brush-tool",
  eraserTool: "design-editing.eraser-tool",
  textTool: "design-editing.text-tool",
  shapeRect: "design-editing.shape-rect",
  alignLeft: "design-editing.align-left",
  alignCenter: "design-editing.align-center",
  distributeH: "design-editing.distribute-h",
  group: "design-editing.group",
  ungroup: "design-editing.ungroup",
  booleanUnion: "design-editing.boolean-union",
  undo: "design-editing.undo",
  redo: "design-editing.redo",
  autosaveNow: "design-editing.autosave-now",
  exportPng: "design-editing.export-png",
  exportSvg: "design-editing.export-svg",
  restoreSession: "design-editing.restore-session",
  applyTemplate: "design-editing.apply-template",
} as const;

export type NodeKind =
  | "group"
  | "rect"
  | "ellipse"
  | "polygon"
  | "line"
  | "path"
  | "text"
  | "image-ref"
  | "component-instance";

export type ActiveTool =
  | "select"
  | "pen"
  | "pencil"
  | "brush"
  | "eraser"
  | "text"
  | "shape"
  | "color-picker";

export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export interface Size2 {
  readonly width: number;
  readonly height: number;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface ColorRGBA {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

export interface SolidFill {
  readonly type: "solid";
  readonly color: ColorRGBA;
}

export interface GradientStop {
  readonly offset: number;
  readonly color: ColorRGBA;
}

export interface GradientFill {
  readonly type: "linear" | "radial";
  readonly stops: readonly GradientStop[];
  readonly angleDeg?: number;
}

export interface PatternFill {
  readonly type: "pattern";
  readonly patternId: string;
  readonly scale: number;
}

export type Fill = SolidFill | GradientFill | PatternFill;

export interface Stroke {
  readonly color: ColorRGBA;
  readonly width: number;
  readonly dash?: readonly number[];
}

export interface PathPoint {
  readonly x: number;
  readonly y: number;
  readonly handleIn?: Vec2;
  readonly handleOut?: Vec2;
}

export interface DesignNode {
  readonly id: string;
  readonly kind: NodeKind;
  readonly name: string;
  readonly parentId: string | null;
  readonly visible: boolean;
  readonly locked: boolean;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rotationDeg: number;
  readonly opacity: number;
  readonly fill?: Fill;
  readonly stroke?: Stroke;
  readonly points?: readonly PathPoint[];
  readonly closed?: boolean;
  readonly text?: string;
  readonly fontSize?: number;
  readonly fontFamily?: string;
  readonly assetId?: string;
  readonly componentId?: string;
  readonly childIds: readonly string[];
}

export interface Artboard {
  readonly id: string;
  readonly pageId: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly background?: ColorRGBA;
}

export interface DesignPage {
  readonly id: string;
  readonly name: string;
  readonly order: number;
  readonly rootLayerId: string;
  readonly artboardIds: readonly string[];
}

export interface DesignDocumentSnapshot {
  readonly schemaVersion: 1;
  readonly documentId: string;
  readonly name: string;
  readonly pages: readonly DesignPage[];
  readonly artboards: readonly Artboard[];
  readonly nodes: readonly DesignNode[];
  readonly activePageId: string;
  readonly selection: readonly string[];
}

export interface DesignSelection {
  readonly nodeIds: readonly string[];
  readonly pageId: string;
}

export interface CameraState {
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

export type BooleanOp = "union" | "intersect" | "subtract" | "exclude";

export type ExportFormat = "png" | "jpg" | "svg" | "pdf";

export interface ExportPreset {
  readonly id: string;
  readonly name: string;
  readonly format: ExportFormat;
  readonly scale: number;
  readonly quality?: number;
  readonly includeArtboards?: boolean;
}

export interface AutosaveRecord {
  readonly revision: number;
  readonly documentId: string;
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
  readonly documentId: string;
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

export interface BrandKit {
  readonly id: string;
  readonly name: string;
  readonly colors: readonly ColorRGBA[];
  readonly fonts: readonly string[];
  readonly logoAssetIds: readonly string[];
}

export interface DesignTemplate {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly pageCount: number;
  readonly artboardWidth: number;
  readonly artboardHeight: number;
}
