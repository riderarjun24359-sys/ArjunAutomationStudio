# Olympus Improvement Index (1–30)

| # | Improvement | Path |
|---|-------------|------|
| 1 | Unified Navigation | `src/olympus/unification/navigation.ts` |
| 2 | Unified Search | `src/olympus/unification/command-search.ts` |
| 3 | Unified Command Palette | `src/olympus/unification/commands.ts` |
| 4 | Unified Notifications | `src/olympus/unification/notifications.ts` |
| 5 | Unified Preferences | `src/olympus/unification/preferences.ts` |
| 6 | Unified Theme Experience (ADL) | `src/olympus/unification/theme.ts` |
| 7 | Unified Keyboard Shortcuts | `src/olympus/unification/shortcuts.ts` |
| 8 | Unified Asset Experience | `src/olympus/unification/assets.ts` |
| 9 | Unified Project Experience | `src/olympus/unification/projects.ts` |
| 10 | Unified Export Experience | `src/olympus/unification/export-experience.ts` |
| 11 | Remove unnecessary clicks | `src/olympus/ux/policies.ts` (`ClickBudgetPolicy`) |
| 12 | Improve workflow speed | `src/olympus/ux/policies.ts` (`WorkflowSpeedPolicy`) |
| 13 | Improve discoverability | `src/olympus/ux/policies.ts` (`DiscoverabilityPolicy`) |
| 14 | Improve onboarding (compose X.3) | `src/olympus/ux/onboarding.ts` |
| 15 | Improve accessibility | `src/olympus/ux/accessibility.ts` |
| 16 | Startup optimization | `src/olympus/performance/monitors.ts` (`startup`) |
| 17 | Memory optimization | `src/olympus/performance/monitors.ts` (`snapshotMemory`) |
| 18 | Background processing | `src/olympus/performance/monitors.ts` (`enqueueBackground` / `tickBackground`) |
| 19 | Large project optimization | `src/olympus/performance/monitors.ts` (`optimizeLargeProject`) |
| 20 | Workspace switching optimization | `src/olympus/performance/monitors.ts` (`measureWorkspaceSwitch`) |
| 21 | Visual consistency audit (ADL) | `src/olympus/audits/runner.ts` |
| 22 | Motion consistency audit (AML) | `src/olympus/audits/runner.ts` |
| 23 | Component consistency audit | `src/olympus/audits/runner.ts` |
| 24 | Documentation audit | `src/olympus/audits/runner.ts` |
| 25 | Error handling audit | `src/olympus/audits/runner.ts` |
| 26 | E2E creator journey audit | `src/olympus/audits/runner.ts` |
| 27 | Agency workflow audit | `src/olympus/audits/runner.ts` |
| 28 | Enterprise workflow audit | `src/olympus/audits/runner.ts` |
| 29 | Marketplace workflow audit | `src/olympus/audits/runner.ts` |
| 30 | SIL workflow audit | `src/olympus/audits/runner.ts` |

## Shared infrastructure

| Piece | Path |
|-------|------|
| Composition root | `src/olympus/project-olympus.ts` |
| Types / flags | `src/olympus/types.ts` |
| A11y surface | `src/olympus/accessibility/a11y.ts` |
| Readiness | `src/olympus/verification/readiness.ts` |
