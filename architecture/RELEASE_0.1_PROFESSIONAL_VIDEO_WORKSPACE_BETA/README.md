# Release 0.1 — Professional Video Workspace Beta

Headless TypeScript **Professional Video Workspace** beta hardening for Arjun Automation Studio.

## Status

Complete (implementation). Package: [`src/video-editing/`](../../src/video-editing/) — **extends** Sprint 18/19 (no parallel editor package).

## Objective

Prepare the Video Workspace for real beta creators through product hardening: performance, large projects, memory, recovery, accessibility, diagnostics, and feedback — without adding Advanced VFX, Motion Graphics, AI Editing, Marketplace, Publishing, Cloud Rendering, Advanced Color Grading, or multi-user live editing.

## Version & flags

| Item | Value |
|------|-------|
| `VIDEO_EDITING_VERSION` | `0.1.0` |
| Release flag | `video-editing.release.0.1` (default on) |
| Prior flags | `video-editing.workspace`, `video-editing.workspace.v2` |

## Modules hardened / added

| Area | Path | Notes |
|------|------|-------|
| Timeline performance | `performance/timeline-optimizer.ts` | Binary-search range queries, windowed pages, invalidate |
| Large projects | `clip-manager` `placeMany` + optimizer | 10k+ clip create/query path |
| Memory | `performance/memory.ts` | Pressure levels, eviction targets |
| Background asset loading | `performance/asset-loader.ts` | Async metadata warm-up into smart cache |
| Smart media cache | `performance/smart-media-cache.ts` | LRU eviction, proxy preference |
| Error recovery | `recovery/error-boundary.ts` | Structured op boundaries + dirty restore |
| Autosave | `autosave/autosave.ts` | Debounce, retry, A/B safe payloads |
| Session restore | `recovery/session-restore.ts` + recovery store | Schema/version validate/repair |
| Keyboard polish | `keyboard-editing/` | Conflicts, defaults docs, custom validation |
| A11y polish | `accessibility/a11y-polish.ts` | Announcements, high contrast, focus |
| UX consistency | `ux/consistency-review.ts` | Command/panel/service/event naming checks |
| Cross-platform | `platform/cross-platform.ts` | Path/time/shortcut normalization |
| Logging | `diagnostics/logger.ts` | Structured workspace logger |
| Crash hooks | `diagnostics/crash-reporter.ts` | Pluggable in-process reporter |
| Diagnostics | `diagnostics/workspace-diagnostics.ts` | Media Diagnostics-style reports |
| Beta feedback | `beta/feedback.ts` | In-app feedback store (no external SaaS) |
| Beta readiness | `beta/beta-readiness.ts` | Checklist automation |

## Release criteria evidence

See [RELEASE_NOTES.md](./RELEASE_NOTES.md) and [BETA_READINESS_CHECKLIST.md](./BETA_READINESS_CHECKLIST.md).

## Explicitly out of scope

- Advanced VFX, Motion Graphics, AI Editing
- Marketplace, Publishing, Cloud Rendering
- Advanced Color Grading
- Multi-user live editing sync
- Real DSP / ffmpeg decode / external crash SaaS

## Usage

```ts
import { createVideoEditingWorkspace } from "@arjun-automation-studio/kernel";

const ve = createVideoEditingWorkspace();
ve.boot();
ve.foundation.projects.create({ id: "p1", name: "Beta Cut" });
ve.openSession({
  sessionId: "s1",
  workspaceId: "ve-1",
  projectId: "p1",
  timelineId: "tl1",
});

ve.clips.placeMany(/* ... */);
ve.optimizer.queryWindow({ viewStartMs: 0, viewEndMs: 10_000, limit: 100 });
ve.assetLoader.enqueue("m1");
ve.assetLoader.tick();
ve.autosave.saveNow();
ve.feedback.submit({ category: "ux", severity: "low", message: "zoom feel" });
expect(ve.verifyBetaReadiness().ok).toBe(true);
```

## Verification

- Unit: `tests/unit/video-editing-release-0.1.test.ts`
- Integration: `tests/integration/video-editing-release-0.1.test.ts`
- Large project / memory: `tests/workspace/video-editing-large-project.test.ts`, `video-editing-memory.test.ts`
- Workflow: `tests/workflow/video-editing-beta-readiness.test.ts`
- E2E: `tests/e2e/video-editing-release-0.1-e2e.test.ts`
- Architecture: `tests/architecture/video-editing-boundary.test.ts`
