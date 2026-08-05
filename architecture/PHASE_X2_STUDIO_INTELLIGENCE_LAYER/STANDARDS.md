# SIL Standards — Phase X.2

These standards are normative for Studio Intelligence Layer design, code, docs, and tests.

## S1 — Never interrupt users

SIL emits suggestions and events only. It does not pause workflows, steal focus, or block APIs. `blocking` is always `false`.

## S2 — Never replace human creativity

SIL does not generate creative content or override editorial decisions. Suggestions advise; humans create.

## S3 — Contextual assistance only

Analyzers require a `SilAnalyzeContext`. No ambient “assistant chat.” Assistance is tied to project, assets, workspace, productivity signals, quality checks, or creator profile snapshots.

## S4 — Every suggestion dismissible

`dismissible: true` on every `Suggestion`. `SuggestionStore.dismiss` is first-class. Policy asserts dismissibility.

## S5 — No mandatory AI

Feature flag enables the layer; assistance remains optional. `noMandatoryAi: true`. There is no required SIL step in creator workflows.

## S6 — Human final control

Dismiss, ignore, or act — creator choice. Automations are suggested, never auto-executed by SIL.

## S7 — Deterministic local intelligence

Rule-based / heuristic only. Forbidden: LLM prompts, cloud AI SDKs, remote inference, chatbot UX.

## S8 — Accessibility of suggestion contracts

Headless a11y metadata required (`ariaLabel`, polite live region guidance, dismiss label). SIL a11y surface uses polite announcements.

## S9 — Privacy by design

Analyze contexts are caller-supplied local snapshots. SIL does not phone home.

## S10 — Performance budgets

Full analyze over ~2k assets should complete well under 250ms on typical CI hardware (see performance tests).
