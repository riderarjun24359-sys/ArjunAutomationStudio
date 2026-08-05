# Sprint 19 — Professional Video Editing Workspace V2

Headless TypeScript **Video Editing Workspace V2** for Arjun Automation Studio.

## Status

Complete (implementation). Package: [`src/video-editing/`](../../src/video-editing/) — **extends** Sprint 18 (no parallel editor package).

## Objective

Transform the Sprint 18 Video Workspace into a professional editing environment focused on **quality, workflow, and usability** — multi-track hardening, advanced edit tools, preview polish, audio surfaces, recovery, performance, and accessibility.

## Reuse (not reimplemented)

| Foundation | Path | Role |
|------------|------|------|
| Studio Kernel | `src/kernel/` | Events, modules, flags, health, services |
| Workspace Framework | `src/workspace/` | Shell, panels, commands, shortcuts, a11y, themes |
| Project & Asset Foundation | `src/project-asset-foundation/` | Projects, assets, version history |
| Media Engine | `src/media-engine/` | Timeline data model + **Proxy Media Manager** |
| Collaboration | `src/collaboration/` | Optional read-only; **no** multi-user live edit sync |
| Creator Workflow / E2E | `src/creator-workflow/`, `src/creator-e2e-workflow/` | Compatible composition roots |
| Video Editing V1 | `src/video-editing/` | Extended in place |

## Modules enhanced / added

### Timeline
- Multi-track hardening (lock, hide/show, colors)
- Track folders
- Snapping (clip edges / markers / ruler ticks)
- Markers
- Timeline ruler
- Timeline minimap

### Editing
- Slip / Slide / Roll tools
- Ripple improvements (linked clips, cross-track, ripple trim)
- Clip linking
- Nested sequences (`nested:{timelineId}` media refs)

### Preview
- Full screen, frame stepping, loop playback, variable rate
- Proxy-aware preview via Media Engine proxies

### Audio
- Stub waveform peaks, meters, volume, fade in/out, mute/solo

### Project recovery
- Crash checkpoints, auto backup, session restore (serializable store)

### Performance
- Viewport clip index, background cache, memory soft limits, proxy workflow

### Accessibility
- Keyboard-first bindings, a11y announcements, high-contrast theme + pref, custom shortcuts

## Feature flags

| Flag | Default | Meaning |
|------|---------|---------|
| `video-editing.workspace` | on | V1 workspace (Sprint 18) |
| `video-editing.workspace.v2` | on | Professional V2 capabilities (Sprint 19) |

## Explicitly out of scope

- Advanced VFX, Motion Graphics, AI Editing
- Marketplace, Publishing, Cloud Rendering
- Advanced Color Grading
- Multi-user live editing sync
- Real DSP / ffmpeg decode

## Usage

```ts
import { createVideoEditingWorkspace } from "@arjun-automation-studio/kernel";

const ve = createVideoEditingWorkspace();
ve.boot();
ve.foundation.projects.create({ id: "p1", name: "Cut" });
ve.openSession({
  sessionId: "s1",
  workspaceId: "ve-1",
  projectId: "p1",
  timelineId: "tl1",
});

ve.snapping.setEnabled(true);
ve.markers.add({ id: "m1", timeMs: 1000, label: "Beat" });
ve.slip.slip("c1", 100);
ve.recovery.checkpoint("crash");
await ve.proxyWorkflow.ensureProxy("m1");
```

## Verification

- Unit: `tests/unit/video-editing-v2-tools.test.ts`
- Integration: `tests/integration/video-editing-v2.test.ts`
- Workspace / a11y / perf: `tests/workspace/video-editing-*.test.ts`
- Workflow: `tests/workflow/video-editing-professional.test.ts`
- Architecture: `tests/architecture/video-editing-boundary.test.ts`

## Memory strategy (summary)

- Cull clips outside viewport before paint (`TimelineOptimizer.visibleClips`)
- Prefer proxy media for preview scrubbing
- Bound waveform / recovery / undo soft limits (`MemoryOptimizer.limits`)
- Clear undo + caches on session close; recovery snapshots are serializable JSON
