# Sprint 13 — Project & Asset Foundation

**Sprint:** 13  
**Date:** 2026-08-05  
**Type:** Implementation sprint (project & asset foundation only)

## Objective

Land the **Project & Asset Foundation** as headless TypeScript services on top of the Sprint 10 Studio Kernel and Sprint 12 Workspace Framework: project registry, workspace–project association, folders, asset registry, metadata, tagging, search index, version history, import/export queues (stubs), recent files, favorites, collections, archive, and asset health monitoring.

## Grounding

- Sprint 5: `ASSET_FLOW.md`, `PROJECT_LIFECYCLE.md`, `CORE_PRODUCT_MODULES.md` (M0, M1 Work Truth, M5 Asset Continuum)
- Sprint 6: storage / search / data architecture (logical; in-memory foundation OK)
- Sprint 10: Studio Kernel (`src/kernel/`) — Event Bus, Module Registry, Config, Health, Shared Services
- Sprint 12: Workspace Framework (`src/workspace/`) — workspace IDs for project association

## Modules implemented

| # | Module | Path | Role |
|---|--------|------|------|
| 1 | Project Registry | `src/project-asset-foundation/project-registry/` | Create/list/get/update project records |
| 2 | Workspace Projects | `src/project-asset-foundation/workspace-projects/` | Link projects to workspace IDs |
| 3 | Folder Manager | `src/project-asset-foundation/folder-manager/` | Hierarchical folders within projects |
| 4 | Asset Registry | `src/project-asset-foundation/asset-registry/` | Register assets with placement & kind |
| 5 | Asset Metadata Engine | `src/project-asset-foundation/asset-metadata-engine/` | Key/value metadata attach/query |
| 6 | Asset Tagging | `src/project-asset-foundation/asset-tagging/` | Tag add/remove/list/filter |
| 7 | Asset Search Index | `src/project-asset-foundation/asset-search-index/` | In-memory name/tags/metadata index |
| 8 | Version History | `src/project-asset-foundation/version-history/` | Revision chain per asset |
| 9 | Import Queue | `src/project-asset-foundation/import-queue/` | Stub job lifecycle (no media I/O) |
| 10 | Export Queue | `src/project-asset-foundation/export-queue/` | Stub job lifecycle (no media I/O) |
| 11 | Recent Files | `src/project-asset-foundation/recent-files/` | Actor-scoped MRU |
| 12 | Favorites | `src/project-asset-foundation/favorites/` | Actor-scoped favorites |
| 13 | Collections | `src/project-asset-foundation/collections/` | Scope-scoped asset groups |
| 14 | Archive System | `src/project-asset-foundation/archive-system/` | Archive/restore projects & assets |
| 15 | Asset Health Monitor | `src/project-asset-foundation/asset-health-monitor/` | Probes registered with kernel Health |

Composition root: `src/project-asset-foundation/foundation.ts` (`createProjectAssetFoundation`).

## Kernel / workspace integration

- Reuses Event Bus, Module Registry, Shared Service Registry, Feature Flags, Health Monitor
- Registers services under `project-asset.*` ids
- Adds `project-asset-foundation` capability on M0; M5 Asset Continuum marked `kernel`
- Emits lifecycle events for projects, assets, queues, favorites, collections, archive
- Optional `shell` dependency validates workspace IDs via Workspace Manager

## Non-goals

No Video Timeline, Video Editing, Motion Graphics, Marketplace, Publishing, Media Processing, AI Editing, Rendering, Authentication, or business/billing logic. In-memory foundation only (no real DB, no filesystem media pipelines).

## Verification

| Check | Command / location |
|-------|--------------------|
| TypeScript | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit tests | `tests/unit/*` (foundation modules) |
| Integration | `tests/integration/project-asset-foundation.test.ts` |
| Architecture | `tests/architecture/project-asset-boundary.test.ts` (+ kernel/workspace boundary updates) |

```bash
npm run verify
```
