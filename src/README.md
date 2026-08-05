# Source — Studio Kernel + Workspace + Project & Asset + Media Engine + Collaboration + Creator E2E Workflow

Application code for Arjun Automation Studio.

- **Sprint 10** — Studio Kernel (`src/kernel/`)
- **Sprint 11** — *not present* in this repository
- **Sprint 12** — Workspace Framework (`src/workspace/`)
- **Sprint 13** — Project & Asset Foundation (`src/project-asset-foundation/`)
- **Sprint 14** — Media Engine Foundation (`src/media-engine/`)
- **Sprint 15** — Collaboration & Review Foundation (`src/collaboration/`)
- **Sprint 16** — *absent* as a full foundation; minimal scaffolding (`src/creator-workflow/`) added for Sprint 17
- **Sprint 17** — End-to-End Creator Workflow (`src/creator-e2e-workflow/`)

## Package

- **Name:** `@arjun-automation-studio/kernel`
- **Entry:** `src/index.ts` → kernel + workspace + project-asset + media-engine + collaboration + creator-workflow + creator-e2e-workflow public APIs
- **Language:** TypeScript (strict)
- **Tests:** Vitest (`tests/unit`, `tests/integration`, `tests/architecture`, `tests/workflow`, `tests/e2e`)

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
| Timeline Data Model | `media-engine/timeline-data-model/` | Tracks/clips/markers — **model only, not an editor** |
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

### Reuse map

See [`architecture/SPRINT_17_E2E_CREATOR_WORKFLOW/README.md`](../architecture/SPRINT_17_E2E_CREATOR_WORKFLOW/README.md).

## Usage

```ts
import { createCreatorE2EWorkflow } from "@arjun-automation-studio/kernel";

const wf = createCreatorE2EWorkflow();
wf.boot();

const { snapshot } = wf.runner.runAll({
  projectId: "p1",
  projectName: "Episode 01",
  workspaceId: "ws-1",
  media: [
    {
      assetId: "a1",
      mediaId: "m1",
      name: "Hero",
      kind: "video",
      formatId: "fmt-mp4",
      uri: "mem://hero.mp4",
    },
  ],
  review: { openedBy: "alice", reviewerId: "bob", autoApprove: true },
});
// snapshot.status === "completed" after steps 1→10
```

## Explicitly out of scope

Timeline Editing, Video Effects, Rendering Engine, Marketplace, Publishing, AI Editing, Authentication product, Business modules (billing), React/UI applications, Database, real websocket infra, and real ffmpeg/native codec bindings.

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
