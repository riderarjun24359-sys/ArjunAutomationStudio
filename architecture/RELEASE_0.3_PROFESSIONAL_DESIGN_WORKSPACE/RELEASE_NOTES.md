# Release Notes — 0.3.0 Professional Design Workspace

## Highlights

- New **Design Workspace** (`src/design-editing/`, `createDesignWorkspace`) as its own workspace kind (`design-editing`)
- **Infinite Canvas** with camera pan/zoom over unbounded coordinate space
- Document structure: **Pages Manager**, **Artboards**, **Layers Panel** (scene graph)
- Drawing: **Shapes**, **Pen**, **Pencil**, **Brush**, **Eraser**, **Text**, **Color Picker** (vector path/node ops)
- Editing: **Alignment**, **Distribution**, **Smart Guides**, **Snapping**, **Boolean Operations**, **Group/Ungroup**
- Libraries: **Asset Library**, **Component Library**, **Brand Kits**, **Icons**, **Illustrations**, **Gradients**, **Pattern Library**
- Export: **PNG / JPG / SVG / PDF** presets + **Batch Export** via project-asset export queue
- Workflow: **Version History**, **Undo/Redo**, **Autosave**, **Session Recovery**, **Template Support**
- Workspace Framework integration: panels, commands, shortcuts, a11y, theme
- Feature flag `design-editing.release.0.3`, version `0.3.0`
- Release 0.1 video and Release 0.2 audio workspaces remain intact

## Known beta / limits

- Headless only — no pixel raster renderer or DOM canvas
- Boolean geometry is AABB/simple-polygon based (not full curve CSG)
- SVG export serializes real SVG; PNG/JPG/PDF enqueue jobs with **stub artifact bodies**
- No collaborative multi-user design sync
- Brush/pencil store vector samples, not bitmap dab engines

## Upgrade notes

- Import `createDesignWorkspace` from the package entry
- Register/boot independently of `createVideoEditingWorkspace` / `createAudioWorkspace`
- Kernel workspace kind union now includes `design-editing`
