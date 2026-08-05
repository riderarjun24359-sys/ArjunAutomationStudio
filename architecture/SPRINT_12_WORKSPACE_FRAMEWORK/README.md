# Sprint 12 — Workspace Framework

**Sprint:** 12  
**Date:** 2026-08-05  
**Type:** Implementation sprint (workspace framework only)

## Objective

Land the **Workspace Framework** as the headless composition layer above the Sprint 10 Studio Kernel: studio shell, navigation session, multi-workspace, logical layout/dock/panel/window models, command/shortcut pipeline, notifications/activity, preferences, theme, and accessibility helpers.

## Sprint 11 note

**Sprint 11 is not present** in this repository. Implementation proceeds directly from Sprint 10 Studio Kernel. No fake Sprint 11 deliverable was invented.

## Grounding

- Sprint 5: Workspace Architecture, Navigation Architecture
- Sprint 6: Workspace Engine concepts, Frontend Architecture (shell/context projection), System Layers (TL6 presentation substrate)
- Sprint 10: Studio Kernel (`src/kernel/`) — reused, not forked

## Modules implemented

| # | Module | Path | Role |
|---|--------|------|------|
| 1 | Studio Shell | `src/workspace/studio-shell.ts` | Composition root; boots kernel + framework |
| 2 | Global Navigation | `src/workspace/global-navigation/` | Session IA over Navigation Registry |
| 3 | Workspace Manager | `src/workspace/workspace-manager/` | Create/list/lifecycle via Workspace Registry |
| 4 | Multi-Workspace Support | `src/workspace/multi-workspace/` | Open set, switch, MRU |
| 5 | Layout Engine | `src/workspace/layout-engine/` | Logical split trees per workspace |
| 6 | Docking System | `src/workspace/docking-system/` | Dock/undock/float placements |
| 7 | Panel Manager | `src/workspace/panel-manager/` | Panel register/open/close/focus |
| 8 | Window Manager | `src/workspace/window-manager/` | Logical main/floating/utility windows |
| 9 | Command Palette | `src/workspace/command-palette/` | Register + fuzzy filter + execute |
| 10 | Notification Center | `src/workspace/notification-center/` | In-memory notifications + events |
| 11 | Activity Center | `src/workspace/activity-center/` | In-memory activity log + events |
| 12 | Keyboard Shortcut Engine | `src/workspace/keyboard-shortcut-engine/` | Chord → command invoke |
| 13 | Preferences System | `src/workspace/preferences-system/` | Typed prefs on Configuration Registry |
| 14 | Theme Manager | `src/workspace/theme-manager/` | Theme tokens / active theme |
| 15 | Accessibility Layer | `src/workspace/accessibility-layer/` | A11y prefs, announcements, focus order |

## Kernel integration

- Reuses Event Bus, Workspace Registry, Navigation Registry, Configuration Registry, Module Registry, Shared Service Registry, Feature Flags, Health Monitor
- Registers workspace services under `workspace.*` service ids
- Adds `workspace-framework` capability on M0
- Registers health probes for key framework services
- Extends kernel event map with shell/workspace/layout/command/a11y events

## Non-goals

No Editor, Timeline, Marketplace, Media Engine, Asset Library, AI Features, Authentication, or business-domain logic. Headless framework only (no React/UI app).

## Verification

| Check | Command / location |
|-------|--------------------|
| TypeScript | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit tests | `tests/unit/*` (kernel + workspace) |
| Integration | `tests/integration/workspace-shell.test.ts` |
| Architecture | `tests/architecture/workspace-boundary.test.ts`, `kernel-boundary.test.ts` |

```bash
npm run verify
```
