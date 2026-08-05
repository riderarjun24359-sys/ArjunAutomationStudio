# Source — Studio Kernel + Workspace + Project & Asset Foundation

Application code for Arjun Automation Studio.

- **Sprint 10** — Studio Kernel (`src/kernel/`)
- **Sprint 11** — *not present* in this repository
- **Sprint 12** — Workspace Framework (`src/workspace/`)
- **Sprint 13** — Project & Asset Foundation (`src/project-asset-foundation/`)

## Package

- **Name:** `@arjun-automation-studio/kernel`
- **Entry:** `src/index.ts` → kernel + workspace + project-asset public APIs
- **Language:** TypeScript (strict)
- **Tests:** Vitest (`tests/unit`, `tests/integration`, `tests/architecture`)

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

## Usage

```ts
import {
  createStudioShell,
  createProjectAssetFoundation,
} from "@arjun-automation-studio/kernel";

const shell = createStudioShell();
const foundation = createProjectAssetFoundation({ shell });
foundation.boot();

shell.workspaces.create({ id: "ws-1", name: "WS", kind: "project" });
foundation.projects.create({ id: "p1", name: "Campaign" });
foundation.workspaceProjects.link("ws-1", "p1");
```

## Explicitly out of scope

Editor, Timeline, Marketplace, Media processing pipelines, AI features, Rendering, Authentication, Business modules (billing), UI applications, Database, and real product media I/O.

## Commands

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run verify
```

See also:

- [`architecture/SPRINT_10_STUDIO_KERNEL/`](../architecture/SPRINT_10_STUDIO_KERNEL/)
- [`architecture/SPRINT_12_WORKSPACE_FRAMEWORK/`](../architecture/SPRINT_12_WORKSPACE_FRAMEWORK/)
- [`architecture/SPRINT_13_PROJECT_ASSET_FOUNDATION/`](../architecture/SPRINT_13_PROJECT_ASSET_FOUNDATION/)
