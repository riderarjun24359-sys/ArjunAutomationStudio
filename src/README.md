# Source — Studio Kernel + Workspace + Project & Asset + Media Engine + Collaboration + Creator E2E + Video Editing + Audio Editing + Design Editing

Application code for Arjun Automation Studio.

- **Sprint 10** — Studio Kernel (`src/kernel/`)
- **Sprint 11** — *not present* in this repository
- **Sprint 12** — Workspace Framework (`src/workspace/`)
- **Sprint 13** — Project & Asset Foundation (`src/project-asset-foundation/`)
- **Sprint 14** — Media Engine Foundation (`src/media-engine/`)
- **Sprint 15** — Collaboration & Review Foundation (`src/collaboration/`)
- **Sprint 16** — *absent* as a full foundation; minimal scaffolding (`src/creator-workflow/`) added for Sprint 17
- **Sprint 17** — End-to-End Creator Workflow (`src/creator-e2e-workflow/`)
- **Sprint 18** — Video Editing Workspace V1 (`src/video-editing/`)
- **Sprint 19** — Professional Video Editing Workspace V2 (extends `src/video-editing/`)
- **Release 0.1** — Professional Video Workspace Beta (hardens `src/video-editing/`, version `0.1.0`)
- **Release 0.2** — Professional Audio Workspace (`src/audio-editing/`, version `0.2.0`)
- **Release 0.3** — Professional Design Workspace (`src/design-editing/`, version `0.3.0`)
- **Release 0.4** — Unified Creative Project (`src/unified-creative-project/`, version `0.4.0`)
- **Release 0.5** — Creator Economy Foundation (`src/creator-economy/`, version `0.5.0`)
- **Phase X.2** — Studio Intelligence Layer (`src/studio-intelligence/`, version `0.5.1`)
- **Sprint X.3** — Creator Experience Excellence (`src/creator-experience/`, version `0.5.2`)
- **Sprint X.4** — Project Olympus (`src/olympus/`, version `0.5.3`)
- **Project Phoenix** — Domain Platform V1.0 RC readiness (`src/phoenix/`, package cut `1.0.0-rc.1`)
- **V1 Production Program** — Product UI RC (`src/v1-production/`, Forge app `apps/studio`, package `1.0.0-rc.2`)

## Package

- **Name:** `@arjun-automation-studio/kernel`
- **Version:** `1.0.0-rc.2` (Product UI V1.0 RC + domain platform; Phoenix harness preserved)
- **Entry:** `src/index.ts` → kernel + workspace + project-asset + media-engine + collaboration + creator-workflow + creator-e2e-workflow + video-editing + audio-editing + design-editing + unified-creative-project + creator-economy + studio-intelligence + creator-experience + olympus + phoenix + v1-production public APIs
- **UI app:** `apps/studio` — `npm run dev:studio`
- **Language:** TypeScript (strict)
- **Tests:** Vitest (`tests/unit`, `tests/integration`, `tests/architecture`, `tests/workflow`, `tests/workspace`, `tests/e2e`)

## Kernel modules (Sprint 10)

| Module | Path | Role |
|--------|------|------|
| Studio Kernel facade | `kernel/studio-kernel.ts` | Boots and composes all registries |
| Module Registry | `kernel/module-registry/` | Product module metadata / capability placeholders |
| Workspace Registry | `kernel/workspace-registry/` | Conceptual workspace definitions & nesting |
| Navigation Registry | `kernel/navigation-registry/` | Conceptual IA regions/nodes (not UI) |
| Event Bus | `kernel/event-bus/` | In-process typed pub/sub |
| Shared Service Registry | `kernel/shared-service-registry/` | Kernel service locator |
| Plugin Registry | `kernel/plugin-registry/` | Plugin declaration & lifecycle hooks only |
| Feature Flag System | `kernel/feature-flags/` | In-memory flags with override |
| Configuration Registry | `kernel/configuration-registry/` | In-memory typed config get/set/override |
| Health Monitor | `kernel/health-monitor/` | Aggregate health from registered probes |

## Workspace Framework modules (Sprint 12)

| Module | Path | Role |
|--------|------|------|
| Studio Shell | `workspace/studio-shell.ts` | Composition root (kernel + framework) |
| Global Navigation | `workspace/global-navigation/` | Session navigation over IA registry |
| Workspace Manager | `workspace/workspace-manager/` | Create/list/lifecycle via registry |
| Multi-Workspace | `workspace/multi-workspace/` | Open/switch/MRU sessions |
| Layout Engine | `workspace/layout-engine/` | Logical split layouts |
| Docking System | `workspace/docking-system/` | Dock/undock placements |
| Panel Manager | `workspace/panel-manager/` | Panel lifecycle/focus |
| Window Manager | `workspace/window-manager/` | Logical windows |
| Command Palette | `workspace/command-palette/` | Fuzzy command invoke |
| Notification Center | `workspace/notification-center/` | In-memory notifications |
| Activity Center | `workspace/activity-center/` | In-memory activity log |
| Keyboard Shortcuts | `workspace/keyboard-shortcut-engine/` | Chord → command |
| Preferences | `workspace/preferences-system/` | Typed prefs on config registry |
| Theme Manager | `workspace/theme-manager/` | Theme tokens / active theme |
| Accessibility | `workspace/accessibility-layer/` | A11y prefs, announcements, focus order |

## Project & Asset Foundation modules (Sprint 13)

| Module | Path | Role |
|--------|------|------|
| Foundation facade | `project-asset-foundation/foundation.ts` | Composition root; boots on kernel (+ optional shell) |
| Project Registry | `project-asset-foundation/project-registry/` | Project create/list/get/update |
| Workspace Projects | `project-asset-foundation/workspace-projects/` | Project ↔ workspace links |
| Folder Manager | `project-asset-foundation/folder-manager/` | Hierarchical folders |
| Asset Registry | `project-asset-foundation/asset-registry/` | Asset register/placement/kind |
| Asset Metadata Engine | `project-asset-foundation/asset-metadata-engine/` | Key/value metadata |
| Asset Tagging | `project-asset-foundation/asset-tagging/` | Tags add/remove/filter |
| Asset Search Index | `project-asset-foundation/asset-search-index/` | In-memory search |
| Version History | `project-asset-foundation/version-history/` | Asset revision chain |
| Import Queue | `project-asset-foundation/import-queue/` | Stub import jobs |
| Export Queue | `project-asset-foundation/export-queue/` | Stub export jobs |
| Recent Files | `project-asset-foundation/recent-files/` | Actor MRU |
| Favorites | `project-asset-foundation/favorites/` | Actor favorites |
| Collections | `project-asset-foundation/collections/` | Scope-scoped groups |
| Archive System | `project-asset-foundation/archive-system/` | Archive/restore |
| Asset Health Monitor | `project-asset-foundation/asset-health-monitor/` | Kernel health probes |

## Media Engine Foundation modules (Sprint 14)

| Module | Path | Role |
|--------|------|------|
| Media Engine facade | `media-engine/media-engine.ts` | Composition root; boots on kernel (+ optional foundation) |
| Media Registry | `media-engine/media-registry/` | Media items linked to asset IDs |
| Media Pipeline Manager | `media-engine/media-pipeline-manager/` | Staged ingest pipeline orchestration |
| Media Metadata Extraction | `media-engine/media-metadata-extraction/` | Pluggable stub extractor |
| Thumbnail Generator | `media-engine/thumbnail-generator/` | Logical thumbnail artifact refs |
| Preview Generator | `media-engine/preview-generator/` | Logical preview artifact refs |
| Media Validation | `media-engine/media-validation/` | Format/codec/resolution checks |
| Media Health Monitor | `media-engine/media-health-monitor/` | Kernel health probes |
| Format Registry | `media-engine/format-registry/` | Known format catalog |
| Codec Registry | `media-engine/codec-registry/` | Known codec catalog |
| Resolution Manager | `media-engine/resolution-manager/` | Resolution profiles |
| Timeline Data Model | `media-engine/timeline-data-model/` | Tracks/clips/markers — **extended in Sprint 18 for edit ops; still not a UI editor** |
| Proxy Media Manager | `media-engine/proxy-media-manager/` | Proxy links / artifact refs |
| Background Processing Queue | `media-engine/background-processing-queue/` | In-process async jobs |
| Processing Status Monitor | `media-engine/processing-status-monitor/` | Job/pipeline status events |
| Media Diagnostics | `media-engine/media-diagnostics/` | Diagnostic reports |

## Collaboration & Review Foundation modules (Sprint 15)

| Module | Path | Role |
|--------|------|------|
| Collaboration facade | `collaboration/collaboration-foundation.ts` | Composition root; boots on kernel (+ optional shell) |
| Collaboration Registry | `collaboration/collaboration-registry/` | Workspace/project-scoped contexts |
| Team Workspace Manager | `collaboration/team-workspace-manager/` | Membership (actorId + role) |
| Role & Permission Layer | `collaboration/role-permission-layer/` | Role defs + permission checks |
| Comment System | `collaboration/comment-system/` | Threaded comments on target refs |
| Annotation Engine | `collaboration/annotation-engine/` | Structured annotations (data only) |
| Review Sessions | `collaboration/review-sessions/` | Open/close review sessions |
| Approval Workflow | `collaboration/approval-workflow/` | Submit/approve/reject/request-changes |
| Task Assignment | `collaboration/task-assignment/` | Create/assign/complete tasks |
| Activity Timeline | `collaboration/activity-timeline/` | Append-only activity feed |
| Presence Service | `collaboration/presence-service/` | In-process presence + heartbeats |
| Notification Routing | `collaboration/notification-routing/` | Event → notification intents |
| Mention System | `collaboration/mention-system/` | Parse/store @mentions |
| Review History | `collaboration/review-history/` | Review decision history |
| Audit Trail | `collaboration/audit-trail/` | Permission-sensitive audit log |
| Collaboration Health | `collaboration/collaboration-health-monitor/` | Kernel health probes |

## Creator Workflow scaffolding (Sprint 16 minimal)

| Module | Path | Role |
|--------|------|------|
| Foundation facade | `creator-workflow/creator-workflow-foundation.ts` | Thin composition root |
| Step Catalog | `creator-workflow/step-catalog/` | Canonical 10-step definitions |

## End-to-End Creator Workflow (Sprint 17)

| Module | Path | Role |
|--------|------|------|
| E2E facade | `creator-e2e-workflow/creator-e2e-workflow.ts` | Boots shell + all foundations + runner |
| Workflow Definition | `creator-e2e-workflow/workflow-definition/` | Ordered step definition |
| Workflow State Machine | `creator-e2e-workflow/workflow-state-machine/` | Run/step status + guards |
| Workflow Runner | `creator-e2e-workflow/workflow-runner/` | Orchestrator |
| Step Handlers | `creator-e2e-workflow/step-handlers/` | Call into existing foundations |
| Work Queue | `creator-e2e-workflow/work-queue/` | Lightweight work queue |
| Review Readiness | `creator-e2e-workflow/review-readiness/` | Approval + validation gate |
| Deliverable Package | `creator-e2e-workflow/deliverable-package/` | Logical package manifest |
| Health Monitor | `creator-e2e-workflow/workflow-health-monitor/` | Kernel health probes |

## Video Editing Workspace (Sprint 18 V1 + Sprint 19 V2 + Release 0.1)

| Module | Path | Role |
|--------|------|------|
| Editing facade | `video-editing/video-editing-workspace.ts` | Composition root; boots shell + foundations |
| Timeline Workspace | `video-editing/timeline-workspace/` | Session over Media Engine timeline document |
| Track Manager | `video-editing/track-manager/` | Tracks; lock/mute/solo/hide; colors |
| Track Folders | `video-editing/track-folders/` | Organizational track grouping |
| Clip Manager | `video-editing/clip-manager/` | Place/move/select/`placeMany` clips |
| Playhead | `video-editing/playhead/` | Seek/play/pause/loop/rate/frame step |
| Zoom & Navigation | `video-editing/zoom-navigation/` | Zoom + scroll window |
| Snapping / Markers / Ruler / Minimap | `video-editing/snapping|markers|ruler|minimap/` | Timeline navigation aids |
| Trim / Split / Ripple | `video-editing/trim-tool|split-tool|ripple-delete/` | Core edit tools |
| Slip / Slide / Roll | `video-editing/slip-edit|slide-edit|roll-edit/` | Professional edit tools |
| Clip Linking / Nested Sequences | `video-editing/clip-linking|nested-sequences/` | Grouping + timeline-as-clip |
| Preview / Inspector / Media Bin | `video-editing/preview-panel|inspector-panel|media-bin/` | Panels |
| Audio (waveforms/meters/controls) | `video-editing/audio-*` | Logical audio surfaces |
| Recovery | `video-editing/recovery/` | Crash / backup / session restore + validation + error boundary |
| Performance | `video-editing/performance/` | Optimizer, proxy, background cache, smart cache, asset loader, memory |
| Keyboard Editing | `video-editing/keyboard-editing/` | Shortcuts, conflicts, defaults docs |
| Diagnostics / Crash / Feedback | `video-editing/diagnostics/`, `beta/` | Logger, crash hooks, diagnostics, beta feedback |
| UX / Platform / A11y | `video-editing/ux|platform|accessibility/` | Consistency, cross-platform, a11y polish |
| Undo / Redo / Autosave / Verification | existing Sprint 18 modules | History + hardened autosave + invariants |

### Usage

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
ve.recovery.checkpoint("crash");
```

See:

- [`architecture/SPRINT_18_VIDEO_EDITING_WORKSPACE_V1/README.md`](../architecture/SPRINT_18_VIDEO_EDITING_WORKSPACE_V1/README.md)
- [`architecture/SPRINT_19_VIDEO_EDITING_WORKSPACE_V2/README.md`](../architecture/SPRINT_19_VIDEO_EDITING_WORKSPACE_V2/README.md)
- [`architecture/RELEASE_0.1_PROFESSIONAL_VIDEO_WORKSPACE_BETA/README.md`](../architecture/RELEASE_0.1_PROFESSIONAL_VIDEO_WORKSPACE_BETA/README.md)
- [`RELEASE_NOTES.md`](../RELEASE_NOTES.md)

## Design Editing Workspace (Release 0.3)

Headless professional design workspace under `src/design-editing/`.

```ts
import { createDesignWorkspace } from "@arjun-automation-studio/kernel";

const de = createDesignWorkspace();
de.boot();
de.foundation.projects.create({ id: "p1", name: "Brand" });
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
```

See [`architecture/RELEASE_0.3_PROFESSIONAL_DESIGN_WORKSPACE/README.md`](../architecture/RELEASE_0.3_PROFESSIONAL_DESIGN_WORKSPACE/README.md).

## Explicitly out of scope (current package)

Advanced VFX, Motion Graphics, AI Editing, Marketplace, Publishing, Cloud Rendering, multi-user edit sync, Advanced Color Grading, Authentication product, Business modules (billing), React/UI applications, Database, real websocket infra, and real ffmpeg/native codec bindings.

## Commands

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run verify
npm run verify:workflow
npm run verify:e2e-workflow
```

See also:

- [`architecture/SPRINT_10_STUDIO_KERNEL/`](../architecture/SPRINT_10_STUDIO_KERNEL/)
- [`architecture/SPRINT_12_WORKSPACE_FRAMEWORK/`](../architecture/SPRINT_12_WORKSPACE_FRAMEWORK/)
- [`architecture/SPRINT_13_PROJECT_ASSET_FOUNDATION/`](../architecture/SPRINT_13_PROJECT_ASSET_FOUNDATION/)
- [`architecture/SPRINT_14_MEDIA_ENGINE_FOUNDATION/`](../architecture/SPRINT_14_MEDIA_ENGINE_FOUNDATION/)
- [`architecture/SPRINT_15_COLLABORATION_REVIEW_FOUNDATION/`](../architecture/SPRINT_15_COLLABORATION_REVIEW_FOUNDATION/)
- [`architecture/SPRINT_17_E2E_CREATOR_WORKFLOW/`](../architecture/SPRINT_17_E2E_CREATOR_WORKFLOW/)
- [`architecture/SPRINT_18_VIDEO_EDITING_WORKSPACE_V1/`](../architecture/SPRINT_18_VIDEO_EDITING_WORKSPACE_V1/)
- [`architecture/SPRINT_19_VIDEO_EDITING_WORKSPACE_V2/`](../architecture/SPRINT_19_VIDEO_EDITING_WORKSPACE_V2/)
- [`architecture/RELEASE_0.2_PROFESSIONAL_AUDIO_WORKSPACE/`](../architecture/RELEASE_0.2_PROFESSIONAL_AUDIO_WORKSPACE/)
- [`architecture/RELEASE_0.3_PROFESSIONAL_DESIGN_WORKSPACE/`](../architecture/RELEASE_0.3_PROFESSIONAL_DESIGN_WORKSPACE/)
- [`architecture/PHASE_X2_STUDIO_INTELLIGENCE_LAYER/`](../architecture/PHASE_X2_STUDIO_INTELLIGENCE_LAYER/)
- [`architecture/SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/`](../architecture/SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/)
- [`architecture/SPRINT_X4_PROJECT_OLYMPUS/`](../architecture/SPRINT_X4_PROJECT_OLYMPUS/)
