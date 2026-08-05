# Problems Fixed — Project Phoenix

| ID | Fix |
|----|-----|
| P1 | Added `tests/architecture/_allowed-src-top-level.ts`; all boundary tests import shared set including `phoenix` |
| P2 | Audio + design autosave: `maxRevisions` ring buffer (default 50) + `setMaxRevisions` |
| P3 | Media background queue: prune terminal jobs beyond `maxRetainedTerminalJobs` (default 200) |
| P4 | Olympus derives `marketplacePaymentsAbsent` via `creatorEconomyPaymentsAbsent()` |
| P5 | Olympus ADL baseline tokens remapped to X.1 (`adl.color.vault-1`, `ember-500`, `adl.space.2`, `adl.elev.1`, `adl.type.rail-sans`); legacy map documented |
| P6 | SIL readiness asserts `neverInterruptUsers`, `humanFinalControl`, `noMandatoryAi` |
| P7 | Creator-economy readiness asserts simulated sales + gateway-name scan; public export of readiness |
| P8 | Removed unused `assistantAction` |
| P9 | Olympus `requiredDocPaths` includes Sprint X.1 README; integration test updated |
| P10–P11 | Version `1.0.0-rc.1` with explicit Domain Platform RC / UI-not-claimed labeling; Phoenix gate + docs |
| — | Added `src/phoenix/` readiness harness + unit/architecture tests |

**Not fixed (deferred intentionally):** P12 shared editor lib extraction; P13 perf test env gating; P14 audio/design crash-reporter parity (documented as remaining risk).
