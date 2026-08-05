# Phase X.2 — Studio Intelligence Layer (SIL)

**Status:** Complete (TypeScript headless domain implementation)  
**Package:** `src/studio-intelligence/`  
**Version:** `0.5.1` (Phase X.2 on Creator Economy `0.5.0` baseline)  
**Feature flag:** `studio-intelligence.phase.x2`  
**Composition root:** `createStudioIntelligenceLayer` / `createSIL`

## What SIL is

An **intelligent orchestration layer** that helps creators throughout the Creative Project lifecycle using **deterministic, rule-based, heuristic** domain logic.

## What SIL is not

- Not a chatbot
- Not a general AI assistant
- Not LLM-prompt driven
- Not dependent on cloud AI
- Not a mandatory product surface
- Not a UI implementation

## SIL principles (always)

1. Never interrupt users  
2. Never replace human creativity  
3. Only provide contextual assistance  
4. Every suggestion must be dismissible  
5. No mandatory AI  
6. Human always has final control  

Encoded in `IntelligencePolicy`, suggestion contracts (`dismissible: true`, `blocking: false`), docs, and tests.

## Module areas (30)

| Area | Modules |
|------|---------|
| Project | 1–5 |
| Asset | 6–10 |
| Workspace | 11–15 |
| Productivity | 16–20 |
| Quality | 21–25 |
| Creator | 26–30 |

See [MODULE_INDEX.md](./MODULE_INDEX.md).

## Integration

Optional wiring to:

- Unified Creative Project
- Video / Audio / Design workspaces (via analyze context hints)
- Studio Kernel (Event Bus, feature flags, health, services)
- Project Foundation / Media Engine / Collaboration (via snapshots)
- Creator Workflow / Creator Economy (portfolio / marketplace / cert suggestions — no payments)

## Events (non-intrusive)

- `studio-intelligence.booted`
- `studio-intelligence.shutdown`
- `studio-intelligence.analyzed`
- `studio-intelligence.suggestion.proposed`
- `studio-intelligence.suggestion.dismissed`

Events never force UI.

## Docs

- [Architecture](./ARCHITECTURE.md)
- [Standards / SIL principles](./STANDARDS.md)
- [Module index 1–30](./MODULE_INDEX.md)
- [Phase notes](./PHASE_NOTES.md)
- [Quality reviews](./REVIEWS/)
