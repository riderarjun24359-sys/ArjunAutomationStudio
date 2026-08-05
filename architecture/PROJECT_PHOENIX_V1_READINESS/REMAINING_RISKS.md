# Remaining Risks — Project Phoenix

| Risk | Impact | Mitigation / next step |
|------|--------|------------------------|
| No product UI | Operators may over-read “V1.0” | Label is **Domain Platform V1.0 RC**; UI V1 not claimed |
| In-memory stores (SIL tips, collab, economy) unbounded until clear | Long-lived process memory growth | Document clear/shutdown; future caps |
| Audio/design recovery thinner than video | Corrupt session restore edge cases | Align hydrate validation in a follow-up |
| Wall-clock perf tests | CI flake on slow Windows | Optional `RUN_LARGE_PERF` gate later |
| Autosave/trim duplication | Triple bug-fix risk | Extract shared helpers after UI sprint |
| Placeholder design-system / untracked Sprint 4–9 trees | Doc noise if committed accidentally | Keep out of Phoenix commit |
| Creator-workflow scaffolding | Incomplete “foundation” naming | Prefer e2e workflow for delivery paths |
| Simulated commerce APIs look real | Misuse as live payments | Keep `simulated: true` + readiness scans |

None of these block **Domain Platform V1.0 RC** with honest labeling.
