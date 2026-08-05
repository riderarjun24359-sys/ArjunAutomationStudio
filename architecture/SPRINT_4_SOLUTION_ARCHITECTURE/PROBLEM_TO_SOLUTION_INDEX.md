# Problem → Solution Index

**Sprint:** 4  
**Observation / context date:** 2026-08-05  
**Rule:** Every Sprint 3 cross-cutting XP and every profession priority-summary P0/P1 row maps to ≥1 solution.

## Coverage summary

| Scope | Count |
|-------|-------|
| Cross-cutting XP-01…XP-08 | 8 |
| Profession priority-summary P0/P1 rows | 60 |
| Total mapped problem rows | 68 |
| Workflow solutions | 23 |
| Capability groups | 13 |

## Master map

| Problem ID | Problem | Band | Source | Solution ID(s) | Doc path(s) |
|------------|---------|------|--------|----------------|-------------|
| `XP-01` | Approval / review bottlenecks | P0 | Cross-cutting | SOL-REV-01, SOL-REV-02 | [`SOL-REV-01`](./capabilities/review-approval-orchestration/solutions/owned-timestamped-review-cycle.md), [`SOL-REV-02`](./capabilities/review-approval-orchestration/solutions/multi-stakeholder-decision-routing.md) |
| `XP-02` | Version confusion / no SSOT | P0 | Cross-cutting | SOL-VER-01, SOL-VER-02 | [`SOL-VER-01`](./capabilities/version-truth-and-publish/solutions/single-source-version-truth.md), [`SOL-VER-02`](./capabilities/version-truth-and-publish/solutions/publish-consume-integrity.md) |
| `XP-03` | Asset search + multi-channel variants | P0 | Cross-cutting | SOL-AST-01, SOL-AST-02 | [`SOL-AST-01`](./capabilities/asset-lifecycle-and-variants/solutions/governed-asset-findability.md), [`SOL-AST-02`](./capabilities/asset-lifecycle-and-variants/solutions/multi-channel-variant-orchestration.md) |
| `XP-04` | Creator / team burnout | P0 | Cross-cutting | SOL-CAP-01, SOL-CAP-02 | [`SOL-CAP-01`](./capabilities/capacity-and-sustainability/solutions/capacity-aware-workload-orchestration.md), [`SOL-CAP-02`](./capabilities/capacity-and-sustainability/solutions/creator-cadence-boundary-ops.md) |
| `XP-05` | AI credit / tool cost unpredictability | P1 | Cross-cutting | SOL-COST-01 | [`SOL-COST-01`](./capabilities/cost-portfolio-transparency/solutions/tool-ai-cost-visibility.md) |
| `XP-06` | External collaborator security & access | P1 | Cross-cutting | SOL-EXT-01, SOL-EXT-02 | [`SOL-EXT-01`](./capabilities/external-collaboration-security/solutions/time-bound-external-access.md), [`SOL-EXT-02`](./capabilities/external-collaboration-security/solutions/pre-release-content-protection.md) |
| `XP-07` | Heavy-app performance | P1 | Cross-cutting | SOL-PERF-01 | [`SOL-PERF-01`](./capabilities/compute-performance-discipline/solutions/performance-aware-production-discipline.md) |
| `XP-08` | Accessibility (tool + content) | P1 | Cross-cutting | SOL-A11Y-01 | [`SOL-A11Y-01`](./capabilities/accessibility-inclusive-production/solutions/accessibility-in-creative-workflows.md) |
| `VE-P0-1` | Review/approval cycles longer than editing | P0 | Video Editors | SOL-REV-01 | [`SOL-REV-01`](./capabilities/review-approval-orchestration/solutions/owned-timestamped-review-cycle.md) |
| `VE-P0-2` | Version confusion / wrong cut in flight | P0 | Video Editors | SOL-VER-01 | [`SOL-VER-01`](./capabilities/version-truth-and-publish/solutions/single-source-version-truth.md) |
| `VE-P0-3` | Scattered feedback (email/Slack) | P0 | Video Editors | SOL-REV-01 | [`SOL-REV-01`](./capabilities/review-approval-orchestration/solutions/owned-timestamped-review-cycle.md) |
| `VE-P1-4` | Performance/stability on large timelines | P1 | Video Editors | SOL-PERF-01 | [`SOL-PERF-01`](./capabilities/compute-performance-discipline/solutions/performance-aware-production-discipline.md) |
| `VE-P1-5` | Multi-format export/delivery rework | P1 | Video Editors | SOL-AST-02, SOL-DEL-02 | [`SOL-AST-02`](./capabilities/asset-lifecycle-and-variants/solutions/multi-channel-variant-orchestration.md), [`SOL-DEL-02`](./capabilities/delivery-handoff-pipelines/solutions/format-spec-delivery-qc.md) |
| `YT-P0-1` | Creator burnout / chronic stress | P0 | YouTubers | SOL-CAP-01, SOL-CAP-02 | [`SOL-CAP-01`](./capabilities/capacity-and-sustainability/solutions/capacity-aware-workload-orchestration.md), [`SOL-CAP-02`](./capabilities/capacity-and-sustainability/solutions/creator-cadence-boundary-ops.md) |
| `YT-P0-2` | Finding time / production load | P0 | YouTubers | SOL-CAP-01 | [`SOL-CAP-01`](./capabilities/capacity-and-sustainability/solutions/capacity-aware-workload-orchestration.md) |
| `YT-P0-3` | Editing & post as bottleneck | P0 | YouTubers | SOL-CAP-01, SOL-REV-01 | [`SOL-CAP-01`](./capabilities/capacity-and-sustainability/solutions/capacity-aware-workload-orchestration.md), [`SOL-REV-01`](./capabilities/review-approval-orchestration/solutions/owned-timestamped-review-cycle.md) |
| `YT-P0-4` | Algorithm / engagement uncertainty | P0 | YouTubers | SOL-CAP-02 | [`SOL-CAP-02`](./capabilities/capacity-and-sustainability/solutions/creator-cadence-boundary-ops.md) |
| `YT-P1-5` | Analytics obsession / boundary failure | P1 | YouTubers | SOL-CAP-02 | [`SOL-CAP-02`](./capabilities/capacity-and-sustainability/solutions/creator-cadence-boundary-ops.md) |
| `CC-P0-1` | Burnout / mental-health load | P0 | Content Creators | SOL-CAP-01, SOL-CAP-02 | [`SOL-CAP-01`](./capabilities/capacity-and-sustainability/solutions/capacity-aware-workload-orchestration.md), [`SOL-CAP-02`](./capabilities/capacity-and-sustainability/solutions/creator-cadence-boundary-ops.md) |
| `CC-P0-2` | Multi-platform variant production | P0 | Content Creators | SOL-AST-02 | [`SOL-AST-02`](./capabilities/asset-lifecycle-and-variants/solutions/multi-channel-variant-orchestration.md) |
| `CC-P0-3` | Algorithm & engagement pressure | P0 | Content Creators | SOL-CAP-02 | [`SOL-CAP-02`](./capabilities/capacity-and-sustainability/solutions/creator-cadence-boundary-ops.md) |
| `CC-P1-4` | Tool sprawl / fragmented workflow | P1 | Content Creators | SOL-COST-01, SOL-GOV-03 | [`SOL-COST-01`](./capabilities/cost-portfolio-transparency/solutions/tool-ai-cost-visibility.md), [`SOL-GOV-03`](./capabilities/enterprise-governance-brand/solutions/tool-integration-boundary-management.md) |
| `CC-P1-5` | Inconsistent brand/voice at speed | P1 | Content Creators | SOL-GOV-01, SOL-AST-02 | [`SOL-GOV-01`](./capabilities/enterprise-governance-brand/solutions/brand-compliance-at-scale.md), [`SOL-AST-02`](./capabilities/asset-lifecycle-and-variants/solutions/multi-channel-variant-orchestration.md) |
| `DS-P0-1` | Design–dev / stakeholder handoff friction | P0 | Designers | SOL-HAN-01, SOL-REV-01 | [`SOL-HAN-01`](./capabilities/handoff-and-integrity/solutions/design-build-handoff-integrity.md), [`SOL-REV-01`](./capabilities/review-approval-orchestration/solutions/owned-timestamped-review-cycle.md) |
| `DS-P1-2` | Large-file / system performance lag | P1 | Designers | SOL-PERF-01 | [`SOL-PERF-01`](./capabilities/compute-performance-discipline/solutions/performance-aware-production-discipline.md) |
| `DS-P1-3` | Version/library governance at scale | P1 | Designers | SOL-VER-01, SOL-HAN-01 | [`SOL-VER-01`](./capabilities/version-truth-and-publish/solutions/single-source-version-truth.md), [`SOL-HAN-01`](./capabilities/handoff-and-integrity/solutions/design-build-handoff-integrity.md) |
| `DS-P1-4` | Seat/pricing complexity | P1 | Designers | SOL-COST-01 | [`SOL-COST-01`](./capabilities/cost-portfolio-transparency/solutions/tool-ai-cost-visibility.md) |
| `DS-P1-5` | Brand inconsistency / asset recreation | P1 | Designers | SOL-GOV-01, SOL-AST-01 | [`SOL-GOV-01`](./capabilities/enterprise-governance-brand/solutions/brand-compliance-at-scale.md), [`SOL-AST-01`](./capabilities/asset-lifecycle-and-variants/solutions/governed-asset-findability.md) |
| `PH-P0-1` | Manual post-shoot client handoff | P0 | Photographers | SOL-DEL-01 | [`SOL-DEL-01`](./capabilities/delivery-handoff-pipelines/solutions/client-delivery-handoff-workflow.md) |
| `PH-P0-2` | Culling / gallery prep time | P0 | Photographers | SOL-DEL-01 | [`SOL-DEL-01`](./capabilities/delivery-handoff-pipelines/solutions/client-delivery-handoff-workflow.md) |
| `PH-P1-3` | Catalog/backup integrity risk | P1 | Photographers | SOL-HAN-02 | [`SOL-HAN-02`](./capabilities/handoff-and-integrity/solutions/dependency-catalog-integrity.md) |
| `PH-P1-4` | Client communication / delivery lag | P1 | Photographers | SOL-DEL-01, SOL-COM-01 | [`SOL-DEL-01`](./capabilities/delivery-handoff-pipelines/solutions/client-delivery-handoff-workflow.md), [`SOL-COM-01`](./capabilities/commercial-scope-boundaries/solutions/revision-scope-commercial-boundaries.md) |
| `PH-P1-5` | Storage & software cost stack | P1 | Photographers | SOL-COST-01 | [`SOL-COST-01`](./capabilities/cost-portfolio-transparency/solutions/tool-ai-cost-visibility.md) |
| `AN-P0-1` | Asset/version chaos across departments | P0 | Animators | SOL-VER-01, SOL-VER-02 | [`SOL-VER-01`](./capabilities/version-truth-and-publish/solutions/single-source-version-truth.md), [`SOL-VER-02`](./capabilities/version-truth-and-publish/solutions/publish-consume-integrity.md) |
| `AN-P0-2` | Render farm / wrong-version waste | P0 | Animators | SOL-VER-02, SOL-PERF-01 | [`SOL-VER-02`](./capabilities/version-truth-and-publish/solutions/publish-consume-integrity.md), [`SOL-PERF-01`](./capabilities/compute-performance-discipline/solutions/performance-aware-production-discipline.md) |
| `AN-P0-3` | Massive file / remote collab latency | P0 | Animators | SOL-MED-01, SOL-MED-02 | [`SOL-MED-01`](./capabilities/media-movement-and-sync/solutions/large-media-movement-and-dailies.md), [`SOL-MED-02`](./capabilities/media-movement-and-sync/solutions/cross-vendor-post-sync.md) |
| `AN-P1-4` | Naming/convention drift | P1 | Animators | SOL-VER-01 | [`SOL-VER-01`](./capabilities/version-truth-and-publish/solutions/single-source-version-truth.md) |
| `AN-P1-5` | Learning curve / pipeline tooling depth | P1 | Animators | SOL-HAN-02 | [`SOL-HAN-02`](./capabilities/handoff-and-integrity/solutions/dependency-catalog-integrity.md) |
| `MD-P0-1` | Project/comp chaos blocking revisions | P0 | Motion Designers | SOL-VER-02, SOL-VER-01 | [`SOL-VER-02`](./capabilities/version-truth-and-publish/solutions/publish-consume-integrity.md), [`SOL-VER-01`](./capabilities/version-truth-and-publish/solutions/single-source-version-truth.md) |
| `MD-P0-2` | Client revision rounds without control systems | P0 | Motion Designers | SOL-REV-01, SOL-COM-01 | [`SOL-REV-01`](./capabilities/review-approval-orchestration/solutions/owned-timestamped-review-cycle.md), [`SOL-COM-01`](./capabilities/commercial-scope-boundaries/solutions/revision-scope-commercial-boundaries.md) |
| `MD-P0-3` | Preview/render performance drag | P0 | Motion Designers | SOL-PERF-01 | [`SOL-PERF-01`](./capabilities/compute-performance-discipline/solutions/performance-aware-production-discipline.md) |
| `MD-P1-4` | Missing fonts/plugins on handoff | P1 | Motion Designers | SOL-HAN-02 | [`SOL-HAN-02`](./capabilities/handoff-and-integrity/solutions/dependency-catalog-integrity.md) |
| `MD-P1-5` | Multi-format delivery re-renders | P1 | Motion Designers | SOL-AST-02, SOL-DEL-02 | [`SOL-AST-02`](./capabilities/asset-lifecycle-and-variants/solutions/multi-channel-variant-orchestration.md), [`SOL-DEL-02`](./capabilities/delivery-handoff-pipelines/solutions/format-spec-delivery-qc.md) |
| `FM-P0-1` | Moving large media across locations/time zones | P0 | Filmmakers | SOL-MED-01 | [`SOL-MED-01`](./capabilities/media-movement-and-sync/solutions/large-media-movement-and-dailies.md) |
| `FM-P0-2` | Dailies → editorial latency | P0 | Filmmakers | SOL-MED-01 | [`SOL-MED-01`](./capabilities/media-movement-and-sync/solutions/large-media-movement-and-dailies.md) |
| `FM-P0-3` | Multi-vendor sync (edit/VFX/sound) | P0 | Filmmakers | SOL-MED-02 | [`SOL-MED-02`](./capabilities/media-movement-and-sync/solutions/cross-vendor-post-sync.md) |
| `FM-P1-4` | Content security for pre-release | P1 | Filmmakers | SOL-EXT-02 | [`SOL-EXT-02`](./capabilities/external-collaboration-security/solutions/pre-release-content-protection.md) |
| `FM-P1-5` | Delivery/version explosion (theatrical + social) | P1 | Filmmakers | SOL-AST-02, SOL-DEL-02 | [`SOL-AST-02`](./capabilities/asset-lifecycle-and-variants/solutions/multi-channel-variant-orchestration.md), [`SOL-DEL-02`](./capabilities/delivery-handoff-pipelines/solutions/format-spec-delivery-qc.md) |
| `CA-P0-1` | Multi-client asset contamination / version chaos | P0 | Creative Agencies | SOL-VER-01, SOL-AST-01 | [`SOL-VER-01`](./capabilities/version-truth-and-publish/solutions/single-source-version-truth.md), [`SOL-AST-01`](./capabilities/asset-lifecycle-and-variants/solutions/governed-asset-findability.md) |
| `CA-P0-2` | Approval bottlenecks across client + internal | P0 | Creative Agencies | SOL-REV-01, SOL-REV-02 | [`SOL-REV-01`](./capabilities/review-approval-orchestration/solutions/owned-timestamped-review-cycle.md), [`SOL-REV-02`](./capabilities/review-approval-orchestration/solutions/multi-stakeholder-decision-routing.md) |
| `CA-P0-3` | Freelancer access & offboarding risk | P0 | Creative Agencies | SOL-EXT-01 | [`SOL-EXT-01`](./capabilities/external-collaboration-security/solutions/time-bound-external-access.md) |
| `CA-P1-4` | Non-billable search/admin time | P1 | Creative Agencies | SOL-AST-01 | [`SOL-AST-01`](./capabilities/asset-lifecycle-and-variants/solutions/governed-asset-findability.md) |
| `CA-P1-5` | Scope creep / revision economics | P1 | Creative Agencies | SOL-COM-01 | [`SOL-COM-01`](./capabilities/commercial-scope-boundaries/solutions/revision-scope-commercial-boundaries.md) |
| `MT-P0-1` | Resource constraints vs content volume | P0 | Marketing Teams | SOL-CAP-01, SOL-AST-02 | [`SOL-CAP-01`](./capabilities/capacity-and-sustainability/solutions/capacity-aware-workload-orchestration.md), [`SOL-AST-02`](./capabilities/asset-lifecycle-and-variants/solutions/multi-channel-variant-orchestration.md) |
| `MT-P0-2` | Variant production for channels/devices | P0 | Marketing Teams | SOL-AST-02 | [`SOL-AST-02`](./capabilities/asset-lifecycle-and-variants/solutions/multi-channel-variant-orchestration.md) |
| `MT-P0-3` | Multi-stakeholder approval latency | P0 | Marketing Teams | SOL-REV-02, SOL-REV-01 | [`SOL-REV-02`](./capabilities/review-approval-orchestration/solutions/multi-stakeholder-decision-routing.md), [`SOL-REV-01`](./capabilities/review-approval-orchestration/solutions/owned-timestamped-review-cycle.md) |
| `MT-P1-4` | Brand inconsistency / compliance risk | P1 | Marketing Teams | SOL-GOV-01 | [`SOL-GOV-01`](./capabilities/enterprise-governance-brand/solutions/brand-compliance-at-scale.md) |
| `MT-P1-5` | DAM/tool integration friction | P1 | Marketing Teams | SOL-GOV-03, SOL-AST-01 | [`SOL-GOV-03`](./capabilities/enterprise-governance-brand/solutions/tool-integration-boundary-management.md), [`SOL-AST-01`](./capabilities/asset-lifecycle-and-variants/solutions/governed-asset-findability.md) |
| `FL-P0-1` | Scope creep / unpaid revisions | P0 | Freelancers | SOL-COM-01 | [`SOL-COM-01`](./capabilities/commercial-scope-boundaries/solutions/revision-scope-commercial-boundaries.md) |
| `FL-P0-2` | Payment delays / weak terms | P0 | Freelancers | SOL-COM-01 | [`SOL-COM-01`](./capabilities/commercial-scope-boundaries/solutions/revision-scope-commercial-boundaries.md) |
| `FL-P0-3` | Client feedback & asset delays | P0 | Freelancers | SOL-COM-01, SOL-REV-01 | [`SOL-COM-01`](./capabilities/commercial-scope-boundaries/solutions/revision-scope-commercial-boundaries.md), [`SOL-REV-01`](./capabilities/review-approval-orchestration/solutions/owned-timestamped-review-cycle.md) |
| `FL-P1-4` | Tooling cost vs irregular income | P1 | Freelancers | SOL-COST-01 | [`SOL-COST-01`](./capabilities/cost-portfolio-transparency/solutions/tool-ai-cost-visibility.md) |
| `FL-P1-5` | Security/IP when using marketplaces & AI | P1 | Freelancers | SOL-EXT-01 | [`SOL-EXT-01`](./capabilities/external-collaboration-security/solutions/time-bound-external-access.md) |
| `EN-P0-1` | Governance vs speed tension | P0 | Enterprise Creative Teams | SOL-REV-02, SOL-GOV-01, SOL-GOV-02 | [`SOL-REV-02`](./capabilities/review-approval-orchestration/solutions/multi-stakeholder-decision-routing.md), [`SOL-GOV-01`](./capabilities/enterprise-governance-brand/solutions/brand-compliance-at-scale.md), [`SOL-GOV-02`](./capabilities/enterprise-governance-brand/solutions/governed-automation-portfolio.md) |
| `EN-P0-2` | Brand/compliance at content scale | P0 | Enterprise Creative Teams | SOL-GOV-01 | [`SOL-GOV-01`](./capabilities/enterprise-governance-brand/solutions/brand-compliance-at-scale.md) |
| `EN-P0-3` | Tool sprawl & integration debt | P0 | Enterprise Creative Teams | SOL-GOV-03, SOL-COST-01 | [`SOL-GOV-03`](./capabilities/enterprise-governance-brand/solutions/tool-integration-boundary-management.md), [`SOL-COST-01`](./capabilities/cost-portfolio-transparency/solutions/tool-ai-cost-visibility.md) |
| `EN-P1-4` | External partner / freelancer risk | P1 | Enterprise Creative Teams | SOL-EXT-01 | [`SOL-EXT-01`](./capabilities/external-collaboration-security/solutions/time-bound-external-access.md) |
| `EN-P1-5` | Shadow automation / AI agents | P1 | Enterprise Creative Teams | SOL-GOV-02 | [`SOL-GOV-02`](./capabilities/enterprise-governance-brand/solutions/governed-automation-portfolio.md) |

## Notes on consolidation

- Duplicate themes across professions share a workflow solution; profession column shows primary origin.
- Secondary frustration-table P0/P1 items in Sprint 3 profession files are treated as facets of the same priority-summary problems and inherit the same mappings (e.g., photographer copy-paste/email → SOL-DEL-01).
- P2 items (e.g., designer AI credit exhaustion) are out of mandatory Sprint 4 coverage; XP-05 already covers credit unpredictability as P1.
