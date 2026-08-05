# SIL Architecture — Phase X.2

## Placement

```
src/studio-intelligence/
  studio-intelligence-layer.ts   # createStudioIntelligenceLayer / createSIL
  types.ts                       # Suggestion, IntelligencePolicy, contexts
  core/                          # policy, suggestion store, analyzer helpers
  project/ asset/ workspace/ productivity/ quality/ creator/
  accessibility/ verification/
  index.ts
```

## Composition root

`createStudioIntelligenceLayer(options?)`:

- Optional `kernel` / `unifiedProject` (shares kernel when UCP provided)
- Boots feature flag `studio-intelligence.phase.x2`
- Registers kernel services + health probe `studio-intelligence`
- Publishes non-intrusive lifecycle events
- Exposes `analyze(context)`, `dismiss(id)`, `listSuggestions()`, `verify()`

## Suggestion contract

Every suggestion is:

- `dismissible: true`
- `blocking: false`
- Categorized (`project` | `asset` | `workspace` | `productivity` | `quality` | `creator`)
- Tagged with `sourceModule`
- Prioritized (`low` | `medium` | `high` | `critical`)
- Accompanied by headless `a11y` metadata (`ariaLabel`, `polite`, `role`, `dismissLabel`)

## IntelligencePolicy

Compile-time / runtime encoding of SIL rules. Rejects non-dismissible or blocking suggestions. Forbids cloud AI and LLM prompts (`allowCloudAi: false`, `allowLlmPrompts: false`).

## Analyze pipeline

1. Caller builds a local `SilAnalyzeContext` (project/assets/activities/creator snapshots).
2. Each of 30 analyzers runs deterministically against the store.
3. Results are proposed as optional suggestions (deduped when identical).
4. UI (future) may present them; SIL never interrupts or auto-applies changes.

## Determinism

No network I/O, no `fetch`, no model calls. Heuristics only (thresholds, ratios, hashes, pattern matches, activity counts).

## Boundaries

- No UI / React
- No payment gateways
- No LLM SDKs
- May import kernel types and optionally accept UCP / Creator Economy at the composition boundary
