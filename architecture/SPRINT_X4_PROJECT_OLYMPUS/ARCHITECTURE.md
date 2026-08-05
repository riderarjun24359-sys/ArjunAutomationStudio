# Project Olympus — Architecture

```
src/olympus/
  project-olympus.ts          # createProjectOlympus / createStudioUnification
  types.ts                    # version, flags, improvement ids, audit types
  index.ts
  unification/                # 1–10 adapters over shell + foundation
  ux/                         # 11–15 policies + onboarding + a11y contracts
  performance/                # 16–20 budgets + monitors
  audits/                     # 21–30 runnable audit engines
  accessibility/
  verification/
```

## Composition

`createProjectOlympus(options?)`:

1. Accepts or creates `StudioShell` + `ProjectAssetFoundation` (shared kernel).
2. Optionally wires SIL, Creator Economy, Creator E2E, Creator Experience (X.3).
3. Builds unified adapters that **delegate** to shell/foundation instances (identity checks).
4. Seeds ADL baseline theme tokens; registers `olympus.help` once.
5. Registers kernel services under `olympus.*` and enables `olympus.sprint.x4`.

## Unification identity

`unificationIdentity()` asserts single registries for navigation, commands, notifications, preferences, theme, and shortcuts. Duplicate surfaces fail readiness and component audits.

## Explicit non-goals

- No React/UI apps
- No new editing/media engines
- No marketplace payment expansion
- No parallel command/nav/search registries
