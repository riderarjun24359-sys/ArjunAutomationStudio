# Source — Studio Kernel + Workspace Framework

Application code for Arjun Automation Studio.

- **Sprint 10** — Studio Kernel (`src/kernel/`)
- **Sprint 11** — *not present* in this repository
- **Sprint 12** — Workspace Framework (`src/workspace/`)

## Package

- **Name:** `@arjun-automation-studio/kernel`
- **Entry:** `src/index.ts` → kernel + workspace public APIs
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

## Usage

```ts
import { createStudioShell } from "@arjun-automation-studio/kernel";

const shell = createStudioShell();
shell.boot();
const health = await shell.kernel.checkHealth();
```

## Explicitly out of scope

Editor, Timeline, Marketplace, Asset library, AI features, Media processing/engine, Authentication, Business modules (M1–M12 implementations), UI applications, Database, and real product APIs.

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
