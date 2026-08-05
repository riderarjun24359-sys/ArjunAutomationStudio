# 10 — Plugin / Extension Architecture

**Sprint:** 6 — Definition (10)  
**Date:** 2026-08-05

## Purpose

Define the technical architecture for **governed automation packages and extension runtime**—realizing Sprint 5 Extension Fabric (M13) and SOL-GOV-02/03 patterns—without SDK marketing, marketplace UI, or API catalogs.

## Thesis

Extensibility is safe only as a **bounded fabric**: declare, own, least-privilege, attribute cost/risk, reverse when needed. Plugins are not an unmanaged script folder.

## Extension classes → technical handling

| Class (Sprint 5) | Technical path |
|------------------|----------------|
| Craft tool adjacency | Integration Brokers + registration into Truth/Assets |
| Review/media peers | Brokers + Event ingress mapped to Decision/Media |
| System of record / DAM | Federation reference plane + Asset sync |
| Identity providers | Kernel identity federation adapters |
| Finance / commercial | Event egress of milestones (payment stays external) |
| Compute / storage fabrics | Media Processing peer pools via Brokers |
| Gen / AI services | Brokers with metering → Cost Service; portfolio visibility |
| Automation plugins | Plugin Runtime (this document’s focus) |

## Plugin definition (architectural)

A **plugin** is a packaged automation unit that:

1. Declares conceptual inputs/outputs and required scopes.  
2. Has a human owner in the automation portfolio (M11).  
3. Runs inside workspace policy via Plugin Runtime.  
4. Emits domain events (review readiness, variant created, QC result, usage).  
5. Cannot mint a parallel object identity family.

## Plugin Runtime (TL3)

```
Install/Enable (governor/builder per policy)
  → Validate declaration & risk class
  → Bind owner + scopes + workspace allowlist
  → Invoke (manual, schedule, or event trigger)
  → Sandboxed execution context (pattern)
  → Outbound only through approved ports
  → Record audit + cost + result status
```

“Sandboxed execution context” is a **pattern requirement**; isolation technology is an open decision.

## Lifecycle states

| State | Meaning |
|-------|---------|
| Declared | Registered in portfolio, not enabled |
| Enabled | Allowed in specified spaces |
| Running | Active invocation(s) |
| Suspended | Policy/risk freeze |
| Retired | No new invokes; history retained |

## Trust & risk classes

**(Assumption)** Plugins carry risk class (low/med/high) affecting required approvals:

- High: touches externals, deletes, broad data egress, autonomous multi-step change.  
- Low: pure derive-within-space with human QC gate.

Control Plane (M11) governs enablement rules.

## Ports available to plugins (conceptual)

Allowed:

- Read authorized metadata/objects  
- Request media jobs  
- Create derivatives/variants under lineage rules  
- Emit candidate decisions / QC annotations (human remains accountable where required)  
- Emit cost/usage meters  

Denied by default:

- Cross-tenant reads  
- Silent publish without publish authority  
- Permanent external grants  
- Disabling audit  

## Relationship to Integration Brokers

Plugins are **in-fabric automation packages**. Integrations are **peer system connections**. Both appear in portfolio governance; both use Permissions principals; integrations typically hold stronger egress concerns.

## Progressive enablement

Creators may use curated low-risk packs; enterprises enable deeper packs under CoE governance—same runtime, different policy.

## Module mapping

Primary: **M13**. Portfolio/governance: **M11**. Cost: **M10**. Triggers across M3/M5/M6/M7. Kernel ownership: **M0**.

## Open decisions

- In-process vs out-of-process isolation.  
- Whether plugins are declarative graphs only vs general compute.  
- Signing/supply-chain requirements for packaged automations.

## Explicit exclusions

No public API surface design, no marketplace UX, no package manager brand, no SDK code.
