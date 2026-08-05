# Release 0.3 — Professional Design Workspace

Headless TypeScript **Professional Design Workspace** for Arjun Automation Studio.

## Status

Complete (implementation). Package: [`src/design-editing/`](../../src/design-editing/) — **new workspace kind** that reuses Studio Kernel, Workspace Framework, Project & Asset Foundation, Media Engine, and Collaboration patterns. Does **not** fork or break Release 0.1 video or Release 0.2 audio workspaces.

## Objective

Ship a production-grade Design Workspace with infinite canvas, document scene graph (pages / artboards / layers), vector drawing tools, editing aids, asset libraries, export presets, and workflow (version history, undo/redo, autosave, recovery, templates).

## Version & flags

| Item | Value |
|------|-------|
| `DESIGN_EDITING_VERSION` | `0.3.0` |
| Release flag | `design-editing.release.0.3` (default on) |
| Workspace kind | `design-editing` |
| Composition root | `createDesignWorkspace` |

## Modules

| Area | Path | Notes |
|------|------|-------|
| Workspace | `design-editing-workspace.ts` | Composition root, panels, commands, health |
| Document model | `document-model/` | Pages, artboards, nodes, selection |
| Infinite canvas | `infinite-canvas/` | Camera pan/zoom over unbounded space |
| Layers / Artboards / Pages | `layers-panel/`, `artboards/`, `pages-manager/` | Scene graph panels |
| Asset / Component libraries | `asset-library/`, `component-library/` | Linked to project-asset foundation |
| Drawing tools | `shapes/`, `pen-tool/`, `pencil-tool/`, `brush-tool/`, `eraser/`, `text-tool/`, `color-picker/` | Vector path builders |
| Editing | `alignment/`, `distribution/`, `smart-guides/`, `snapping/`, `boolean-ops/`, `group/` | Layout + geometry ops |
| Geometry | `geometry/polygon-boolean.ts` | Pure-TS AABB boolean helpers |
| Brand / Icons / Illustrations / Gradients / Patterns | dedicated folders | Registries |
| Export | `export-presets/` | PNG/JPG/SVG/PDF + batch via export queue |
| Workflow | `version-history/`, `undo-redo/`, `autosave/`, `recovery/`, `templates/` | Pattern-aligned with audio/video |

## Explicitly out of scope / known beta limits

- Headless engine only — no React/canvas renderer UI
- Drawing tools build **vector paths/nodes**, not a pixel raster engine
- Boolean ops use deterministic AABB/simple polygon helpers (not full bezier CSG)
- SVG export is real string serialization; **PNG/JPG/PDF are stub serializers** with valid job lifecycle
- No multi-user live edit sync; collaboration remains optional/read-only
- No marketplace, publishing, auth, cloud render, or AI design features

## Usage

```ts
import { createDesignWorkspace } from "@arjun-automation-studio/kernel";

const de = createDesignWorkspace();
de.boot();
de.foundation.projects.create({ id: "p1", name: "Brand Kit" });
de.openSession({
  sessionId: "s1",
  workspaceId: "de-1",
  projectId: "p1",
  documentId: "doc1",
});

de.shapes.create({ id: "r1", kind: "rect", x: 0, y: 0, width: 200, height: 120 });
de.exportPresets.enqueueExport({
  presetId: "svg-vector",
  projectId: "p1",
  documentId: "doc1",
});
expect(de.verify().ok).toBe(true);
```

## Verification

- Unit: `tests/unit/design-editing-release-0.3.test.ts`
- Integration: `tests/integration/design-editing-release-0.3.test.ts`
- Performance: `tests/workspace/design-editing-performance.test.ts`
- Accessibility: `tests/workspace/design-editing-a11y.test.ts`
- Workflow: `tests/workflow/design-editing-professional.test.ts`
- E2E: `tests/e2e/design-editing-release-0.3-e2e.test.ts`
- Architecture: `tests/architecture/design-editing-boundary.test.ts`

## Release notes

See [RELEASE_NOTES.md](./RELEASE_NOTES.md).
