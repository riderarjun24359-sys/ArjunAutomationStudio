# Sprint 18 — Video Editing Workspace V1

Headless TypeScript **Video Editing Workspace V1** for Arjun Automation Studio.

## Status

Complete (implementation). Package: [`src/video-editing/`](../../src/video-editing/).

## Objective

Build the first usable Video Editing Workspace on existing Studio foundations—professional V1 timeline editing via APIs, workspace shell wiring (panels/commands/shortcuts), and a verification suite. No full React video application.

## Reuse (not reimplemented)

| Foundation | Path | Role |
|------------|------|------|
| Studio Kernel | `src/kernel/` | Events, modules, flags, health, services |
| Workspace Framework | `src/workspace/` | Shell, panels, layout, commands, shortcuts, a11y |
| Project & Asset Foundation | `src/project-asset-foundation/` | Projects, assets, version history (autosave) |
| Media Engine | `src/media-engine/` | Media registry + **extended** timeline data model |
| Collaboration | `src/collaboration/` | Optional read-only; **no** multi-user live edit sync |
| Creator Workflow / E2E | `src/creator-workflow/`, `src/creator-e2e-workflow/` | Compatible composition roots |

## Modules implemented

1. **Video Editing Workspace** — `createVideoEditingWorkspace` composition root  
2. **Timeline Workspace** — session owning a Media Engine timeline document  
3. **Track Manager** — add/remove/reorder; lock/mute/solo flags  
4. **Clip Manager** — place/move/select from media bin  
5. **Playhead** — seek/play/pause logical clock (stub ticker)  
6. **Zoom & Navigation** — zoom level + view window scroll  
7. **Trim Tool** — edit clip in/out  
8. **Split Tool** — split at playhead  
9. **Ripple Delete** — delete selection and close gaps  
10. **Preview Panel** — stub preview state (frame/time/source clip)  
11. **Inspector Panel** — selected clip/track properties  
12. **Media Bin** — project media listing via asset + media registries  
13. **Undo / Redo** — command stack for edit operations  
14. **Autosave** — dirty/periodic save + optional version-history linkage  
15. **Workspace Verification** — boot + invariant report  

## Media Engine extension

Sprint 18 **extends** `timeline-data-model` (update/remove/reorder/snapshot import-export). It does **not** fork a conflicting timeline representation.

## V1 in scope

- Headless editing engine + Studio Shell panel/command/shortcut wiring  
- Single-user timeline editing ops listed above  
- Event bus emissions for edit ops  
- Feature flag `video-editing.workspace`  
- Workspace kind `video-editing`  
- Module capability `video-editing-workspace` (M2)  
- Unit, integration, workspace, e2e, a11y, and performance verification  

## Explicitly out of scope

- Advanced VFX  
- Motion Graphics  
- AI Editing  
- Marketplace  
- Publishing  
- Cloud Rendering  
- Multi-user editing / concurrent edit sync (presence may remain from collab)  
- Advanced Color Grading  
- Real media decode / ffmpeg  
- React/UI video application  

## Usage

```ts
import { createVideoEditingWorkspace } from "@arjun-automation-studio/kernel";

const ve = createVideoEditingWorkspace();
ve.boot();

ve.foundation.projects.create({ id: "p1", name: "Cut" });
// register assets + media…
ve.openSession({
  sessionId: "s1",
  workspaceId: "ve-1",
  projectId: "p1",
  timelineId: "tl1",
});

ve.clips.place({
  id: "c1",
  trackId: ve.tracks.list()[0]!.id,
  mediaId: "m1",
  startMs: 0,
  mediaDurationMs: 2000,
});
ve.trim.trim("c1", 100, 1800);
ve.split.splitAtPlayhead("c1", 900);
ve.undoRedo.undo();
ve.autosave.saveNow();

const report = ve.verification.verify(ve);
```

## Performance thresholds

Documented in `tests/workspace/video-editing-performance.test.ts`:

| Op | N | Max wall time |
|----|---|---------------|
| Place | 40 clips | 2000 ms |
| Trim | 40 clips | 2000 ms |
| Split | ~20 clips | 3000 ms |

## Verification

```bash
npm run typecheck
npm run lint
npm test
```

## Related

- [`src/README.md`](../../src/README.md)
- [`architecture/README.md`](../README.md)
- [`roadmap/README.md`](../../roadmap/README.md)
