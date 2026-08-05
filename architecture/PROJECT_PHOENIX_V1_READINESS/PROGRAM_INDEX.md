# Program Index — Project Phoenix (1–25)

| # | Program | Primary evidence | Status |
|---|---------|------------------|--------|
| 1 | End-to-end module audit | [AUDIT_REPORT.md](./AUDIT_REPORT.md) | Done |
| 2 | Remove duplicate logic | Shared `ALLOWED_SRC_TOP_LEVEL`; removed dead `assistantAction` | Done (targeted) |
| 3 | Remove unused code | Dead assistant helper removed | Done (targeted) |
| 4 | Optimize startup | Caller-driven boot; Olympus startup sample retained | Reviewed |
| 5 | Optimize memory | Audio/design autosave ring buffer; media job prune | Fixed |
| 6 | Optimize rendering | Headless logical export/render budgets (Olympus perf) | Reviewed |
| 7 | Optimize background tasks | Media queue terminal-job retention cap | Fixed |
| 8 | Validate every workspace | Existing workspace + a11y/perf suites; Olympus verify | Pass |
| 9 | Validate every workflow | Workflow + e2e suites; Phoenix gate programs | Pass |
| 10 | Validate every integration | Integration suites + Phoenix compose test | Pass |
| 11 | Accessibility review | [REVIEWS/01_ACCESSIBILITY_REVIEW.md](./REVIEWS/01_ACCESSIBILITY_REVIEW.md) | Done |
| 12 | Security review | [REVIEWS/02_SECURITY_REVIEW.md](./REVIEWS/02_SECURITY_REVIEW.md) | Done |
| 13 | Performance review | [REVIEWS/03_PERFORMANCE_REVIEW.md](./REVIEWS/03_PERFORMANCE_REVIEW.md) | Done |
| 14 | Documentation review | [REVIEWS/04_DOCUMENTATION_REVIEW.md](./REVIEWS/04_DOCUMENTATION_REVIEW.md) | Done |
| 15 | API review | [REVIEWS/05_API_REVIEW.md](./REVIEWS/05_API_REVIEW.md) | Done |
| 16 | Error handling review | [REVIEWS/06_ERROR_HANDLING_REVIEW.md](./REVIEWS/06_ERROR_HANDLING_REVIEW.md) | Done |
| 17 | Crash recovery review | [REVIEWS/07_CRASH_RECOVERY_REVIEW.md](./REVIEWS/07_CRASH_RECOVERY_REVIEW.md) | Done |
| 18 | Plugin compatibility review | [REVIEWS/08_PLUGIN_COMPATIBILITY_REVIEW.md](./REVIEWS/08_PLUGIN_COMPATIBILITY_REVIEW.md) | Done |
| 19 | Marketplace readiness | [REVIEWS/09_MARKETPLACE_READINESS_REVIEW.md](./REVIEWS/09_MARKETPLACE_READINESS_REVIEW.md) | Done |
| 20 | Intelligence (SIL) review | [REVIEWS/10_INTELLIGENCE_REVIEW.md](./REVIEWS/10_INTELLIGENCE_REVIEW.md) | Done |
| 21 | UI consistency vs ADL | [REVIEWS/11_UI_ADL_REVIEW.md](./REVIEWS/11_UI_ADL_REVIEW.md) | Done (contractual) |
| 22 | Motion consistency vs AML | [REVIEWS/12_MOTION_AML_REVIEW.md](./REVIEWS/12_MOTION_AML_REVIEW.md) | Done (contractual) |
| 23 | Design language compliance | [REVIEWS/13_DESIGN_LANGUAGE_REVIEW.md](./REVIEWS/13_DESIGN_LANGUAGE_REVIEW.md) | Done (contractual) |
| 24 | Beta readiness | [REVIEWS/14_BETA_READINESS.md](./REVIEWS/14_BETA_READINESS.md) | Done |
| 25 | Release Candidate prep | Score + version `1.0.0-rc.1` + RELEASE_NOTES | Done |
