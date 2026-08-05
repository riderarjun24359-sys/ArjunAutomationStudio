# 18 — Observability Architecture

**Sprint:** 6 — Definition (18)  
**Date:** 2026-08-05

## Purpose

Define observability for operational reality—aligned with foundation P4 (observability without theater) and creative-ops needs for queues, grants, QC, cost, and capacity.

## Thesis

Observability answers **operator and governor decisions**: What is stuck? Is it human wait or system fault? Which automation is failing? Which tenant is saturated? Decorative dashboards without actionability are rejected.

## Pillars (pattern-level)

| Pillar | Use in AAS |
|--------|------------|
| Structured logs | Domain/engine actions with tenancy + correlation |
| Metrics | Latency classes, queue depth, error rates, grant expiries, cost burn |
| Traces | Cross-service user intents via correlation/causation IDs |
| Audit evidence | Security/governance record (related but distinct plane) |
| Product analytics (optional) | Outcome metrics later—must not replace ops truth |

## Golden signals (creative-ops adapted)

1. **Command latency** by class (truth, decision, search).  
2. **Media queue depth & age** by priority class.  
3. **Job failure / poison rate**.  
4. **Grant misuse / expiry backlog**.  
5. **Search lag** vs metadata SSOT.  
6. **Integration health** (sync lag, dead letters).  
7. **Capacity WIP / wait ratios** (M9).  
8. **Cost burn anomalies** (M10).  
9. **Authz denial spikes** (security).  
10. **Plugin suspension / error rates** (M13).

## Correlation model

Every user or automation intent carries:

- Tenant/space keys  
- Actor principal  
- Correlation ID  
- Work object IDs when applicable  

Traces stitch edge → domain → engine → broker without requiring a specific APM brand.

## Views by persona (logical, not UI)

| Persona | Needs |
|---------|-------|
| Operator | Queues, failed jobs, sync, recover actions |
| Builder | Automation run outcomes, why a pin/QC blocked |
| Governor | Portfolio risk, policy violations, cost envelopes, audit drills |
| Security | Grant anomalies, egress denials |

## Alerting principles

- Alert on **symptoms requiring action**, not raw noise.  
- Distinguish Sev classes for security vs logistics delay vs cost overrun.  
- Avoid paging on eventual-consistency lag within budget.  
- Tie alerts to runbooks conceptually (future standards).

## Privacy & tenancy in telemetry

- Telemetry inherits tenancy tags; cross-tenant ops access is tightly controlled.  
- Pre-release content must not leak via log payloads (reference IDs, not bytes).  
- Personal data minimization in logs.

## Relationship to Success Metrics

`docs/SUCCESS_METRICS.md` outcome metrics may later consume aggregated observability, but Sprint 6 does not invent vanity KPI dashboards.

## Module mapping

Cross-cutting; strongest coupling to M6, M8, M9, M10, M11, M13, Events, Media, Integration.

## Open decisions

- Telemetry backend technology.  
- Retention windows per signal class.  
- Customer-visible status pages depth.

## Explicit exclusions

No Grafana/Datadog/etc. selection, no dashboard wireframes, no log schema DDL.
