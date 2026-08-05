# 19 — Testing Architecture

**Sprint:** 6 — Definition (19)  
**Date:** 2026-08-05

## Purpose

Define how AAS will be verified as it is built—aligned with foundation E4 (testability is non-optional)—without selecting test frameworks or writing test code in this sprint.

## Thesis

Critical behaviors of a creative automation OS are **policy, truth, tenancy, grants, and integrity**. Testing architecture prioritizes those invariants over superficial UI snapshots.

## Test layers

| Layer | Intent | Examples of targets |
|-------|--------|---------------------|
| Domain invariant tests | Pure domain rules | Publish ≠ save; grant expiry; contamination deny |
| Contract tests (conceptual) | Ports between domains/engines | Truth↔Decision; Media↔Logistics |
| Permission matrix tests | Authz dimensions | Role×action×object×tenancy |
| Integration broker fakes | Peer failure/drift | DAM delete; IdP outage |
| Event consumer idempotency | At-least-once safety | Duplicate publish facts |
| Media pipeline soak | Heavy path realism | Proxy derive; poison job quarantine |
| Collaboration concurrency | Decision races | Dual approval routing |
| Security regression | Sev-1 classes | Search leakage; pocket escalation |
| Progressive complexity tests | Facet gating | Creator path hides control plane |
| End-to-end journey tests | Sprint 5 journeys J1–J5 at API/domain level (not UI polish) | Campaign ship; freelancer pocket; film logistics |
| Performance class tests | Latency/throughput classes | Interactive vs batch isolation |
| Chaos / fault injection (later) | Resilience | Broker down; queue stall |

## What “journey tests” mean here

Exercise **domain+engine flows** for Sprint 5 primary journeys using fixtures and fakes—not pixel UI automation as the primary gate. UI tests may exist later as a thinner outer layer.

## Fixture & tenancy strategy

- Multi-tenant fixtures are mandatory (org A vs org B contamination cases).  
- External pocket fixtures with TTL near expiry.  
- Federated reference fixtures for multi-DAM assumptions.  
- Media fixtures use representative sizes/classes without requiring production film libraries in unit tests.

## Environments

Align with Deployment Architecture: unit/contract in CI-like loops; soak/perf in staging; security regression before production rings. Toolchain brands are open.

## Quality gates (architectural)

Changes touching Permissions, Truth, Boundary, or Integration brokers require expanded suites. Plugin Runtime changes require risk-class tests. “Works on my machine” media scripts are not gates.

## Traceability to principles

| Principle | Test emphasis |
|-----------|---------------|
| P2 Ownership | Unowned automation rejected |
| P3 Safe change | Recoverable states; rollback paths |
| P4 Observability | Faults emit actionable signals |
| E2 Explicit contracts | Port/contract tests |
| E3 Security/tenancy | Contamination & grant tests |
| E4 Testability | Domains isolatable via ports |

## Module mapping

Highest criticality: M0, M1, M3, M8, M11, M13, Permissions, Media, Search authz.

## Open decisions

- Coverage thresholds numerically.  
- Exact CI product.  
- Degree of production traffic replaying (careful with pre-release data).

## Explicit exclusions

No test framework selection, no sample test code, no UI screenshot baselines as architecture requirements.
