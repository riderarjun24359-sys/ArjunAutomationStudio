# V1 Readiness Score — Project Phoenix

## Label

**Domain Platform V1.0 RC (headless)** — Product UI V1 **not** claimed.

## Score

| | |
|--|--|
| **Composite** | **82 / 100** |
| **Ship decision** | Release Candidate (`1.0.0-rc.1`) for domain platform |
| **Full product UI V1** | Not ready (score would require shipping UI + ADL/AML visual proof) |

## Rubric (max 100)

| Category | Max | Awarded | Notes |
|----------|-----|---------|-------|
| Domain modules boot + readiness | 35 | 35 | Kernel→Olympus stack verifies |
| Intelligence / experience policy | 12 | 12 | SIL + CEX dismissible/non-blocking |
| Marketplace domain (no payments) | 10 | 10 | Simulated sales + payment absence checks |
| Unification (Olympus) | 12 | 12 | Single registries + audits |
| Runtime hygiene | 8 | 7 | Caps added; long-lived stores remain |
| Docs / API / recovery honesty | 10 | 8 | Docs aligned; recovery parity gaps |
| A11y / ADL / AML contractual | 8 | 6 | Headless contracts; no visual UI |
| Product UI V1 | 5 | 2 | Honest partial credit only |

## Gate thresholds

- `createPhoenixReadinessGate().evaluate().ok` requires score ≥ 70, no error-severity issues, and composed module verify() pass.
- Package version **1.0.0-rc.1** (not bare `1.0.0`) until product UI V1 or explicit GA decision.

## How to re-score

```ts
const gate = createPhoenixReadinessGate({ kernel, sil, creatorEconomy, creatorExperience, olympus });
gate.boot();
const report = gate.evaluate();
// report.score.score / report.score.rubric
```
