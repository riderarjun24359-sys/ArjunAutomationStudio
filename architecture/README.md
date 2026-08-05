# Architecture

Solution and system architecture materials for Arjun Automation Studio.

## Sprint index

| Sprint | Status | Location |
|--------|--------|----------|
| Sprint 4 — Solution Architecture | Complete (architecture / solution design documentation only) | [SPRINT_4_SOLUTION_ARCHITECTURE/](./SPRINT_4_SOLUTION_ARCHITECTURE/) |
| Sprint 5 — Product Architecture | Complete (product architecture documentation only) | [SPRINT_5_PRODUCT_ARCHITECTURE/](./SPRINT_5_PRODUCT_ARCHITECTURE/) |
| Sprint 6 — Technical Architecture | Complete (technical architecture documentation only) | [SPRINT_6_TECHNICAL_ARCHITECTURE/](./SPRINT_6_TECHNICAL_ARCHITECTURE/) |
| Sprint 7 | Not present in repository | — |
| Sprint 8 — Global Creative Asset & Ecosystem Architecture | Complete (ecosystem architecture documentation only) | [SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/](./SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/) |
| Sprint 9 — Business & Growth Operating Model | Complete (business architecture / operating model documentation only) | [SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/](./SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/) |
| Sprint 10 — Studio Kernel | Complete (TypeScript kernel implementation) | [SPRINT_10_STUDIO_KERNEL/](./SPRINT_10_STUDIO_KERNEL/) |
| Sprint 11 | Not present in repository | — |
| Sprint 12 — Workspace Framework | Complete (TypeScript workspace framework implementation) | [SPRINT_12_WORKSPACE_FRAMEWORK/](./SPRINT_12_WORKSPACE_FRAMEWORK/) |
| Sprint 13 — Project & Asset Foundation | Complete (TypeScript project & asset foundation implementation) | [SPRINT_13_PROJECT_ASSET_FOUNDATION/](./SPRINT_13_PROJECT_ASSET_FOUNDATION/) |
| Sprint 14 — Media Engine Foundation | Complete (TypeScript media engine foundation implementation) | [SPRINT_14_MEDIA_ENGINE_FOUNDATION/](./SPRINT_14_MEDIA_ENGINE_FOUNDATION/) |
| Sprint 15 — Collaboration & Review Foundation | Complete (TypeScript collaboration & review foundation implementation) | [SPRINT_15_COLLABORATION_REVIEW_FOUNDATION/](./SPRINT_15_COLLABORATION_REVIEW_FOUNDATION/) |
| Sprint 16 — Creator Workflow Foundation | Absent as a full sprint; minimal scaffolding added for Sprint 17 (`src/creator-workflow/`) | — |
| Sprint 17 — First End-to-End Creator Workflow | Complete (TypeScript e2e creator delivery orchestration) | [SPRINT_17_E2E_CREATOR_WORKFLOW/](./SPRINT_17_E2E_CREATOR_WORKFLOW/) |
| Sprint 18 — Video Editing Workspace V1 | Complete (TypeScript headless video editing workspace) | [SPRINT_18_VIDEO_EDITING_WORKSPACE_V1/](./SPRINT_18_VIDEO_EDITING_WORKSPACE_V1/) |
| Sprint 19 — Professional Video Editing Workspace V2 | Complete (extends Sprint 18 video-editing package) | [SPRINT_19_VIDEO_EDITING_WORKSPACE_V2/](./SPRINT_19_VIDEO_EDITING_WORKSPACE_V2/) |
| Release 0.1 — Professional Video Workspace Beta | Complete (hardens Sprint 18/19 video-editing package) | [RELEASE_0.1_PROFESSIONAL_VIDEO_WORKSPACE_BETA/](./RELEASE_0.1_PROFESSIONAL_VIDEO_WORKSPACE_BETA/) |
| Release 0.2 — Professional Audio Workspace | Complete (new `src/audio-editing/` workspace) | [RELEASE_0.2_PROFESSIONAL_AUDIO_WORKSPACE/](./RELEASE_0.2_PROFESSIONAL_AUDIO_WORKSPACE/) |
| Release 0.3 — Professional Design Workspace | Complete (new `src/design-editing/` workspace) | [RELEASE_0.3_PROFESSIONAL_DESIGN_WORKSPACE/](./RELEASE_0.3_PROFESSIONAL_DESIGN_WORKSPACE/) |
| Release 0.4 — Unified Creative Project | Complete (new `src/unified-creative-project/`) | [RELEASE_0.4_UNIFIED_CREATIVE_PROJECT/](./RELEASE_0.4_UNIFIED_CREATIVE_PROJECT/) |
| Release 0.5 — Creator Economy Foundation | Complete (new `src/creator-economy/`) | [RELEASE_0.5_CREATOR_ECONOMY_FOUNDATION/](./RELEASE_0.5_CREATOR_ECONOMY_FOUNDATION/) |
| Sprint X.1 — Arjun Design Language (ADL) + Motion Language (AML) | Complete (experience architecture / visual & interaction standards documentation only) | [SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/](./SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/) |
| Phase X.2 — Studio Intelligence Layer (SIL) | Complete (new `src/studio-intelligence/` deterministic orchestration intelligence) | [PHASE_X2_STUDIO_INTELLIGENCE_LAYER/](./PHASE_X2_STUDIO_INTELLIGENCE_LAYER/) |
| Sprint X.3 — Creator Experience Excellence | Complete (new `src/creator-experience/` headless experience orchestration) | [SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/](./SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/) |
| Sprint X.4 — Project Olympus (Product Excellence) | Complete (new `src/olympus/` unification + audits) | [SPRINT_X4_PROJECT_OLYMPUS/](./SPRINT_X4_PROJECT_OLYMPUS/) |
| Project Phoenix — Domain Platform V1.0 RC | Complete (readiness audit + thin `src/phoenix/` gate; no new major subsystems) | [PROJECT_PHOENIX_V1_READINESS/](./PROJECT_PHOENIX_V1_READINESS/) |
| V1 Production Program — Product UI RC | Complete (Forge UI `apps/studio` + Programs A–E; `src/v1-production/`; version `1.0.0-rc.2`) | [V1_PRODUCTION_PROGRAM/](./V1_PRODUCTION_PROGRAM/) |

## V1 Production Program quick links

- [Overview](./V1_PRODUCTION_PROGRAM/README.md)
- [Program A — Premium Native UI](./V1_PRODUCTION_PROGRAM/PROGRAM_A_PREMIUM_NATIVE_UI.md)
- [Program B — Professional Editing](./V1_PRODUCTION_PROGRAM/PROGRAM_B_PROFESSIONAL_EDITING.md)
- [Program C — Creator Platform](./V1_PRODUCTION_PROGRAM/PROGRAM_C_CREATOR_PLATFORM.md)
- [Program D — Enterprise](./V1_PRODUCTION_PROGRAM/PROGRAM_D_ENTERPRISE.md)
- [Program E — Launch Readiness](./V1_PRODUCTION_PROGRAM/PROGRAM_E_LAUNCH_READINESS.md)
- [Quality gates](./V1_PRODUCTION_PROGRAM/QUALITY_GATES.md) · [Release plan](./V1_PRODUCTION_PROGRAM/RELEASE_PLAN.md)

Run the Forge UI: `npm run dev:studio`.

## Project Phoenix quick links

- [Overview](./PROJECT_PHOENIX_V1_READINESS/README.md)
- [Program index (1–25)](./PROJECT_PHOENIX_V1_READINESS/PROGRAM_INDEX.md)
- [Audit report](./PROJECT_PHOENIX_V1_READINESS/AUDIT_REPORT.md)
- [V1 readiness score](./PROJECT_PHOENIX_V1_READINESS/V1_READINESS_SCORE.md)
- [Problems found / fixed](./PROJECT_PHOENIX_V1_READINESS/PROBLEMS_FOUND.md) · [PROBLEMS_FIXED.md](./PROJECT_PHOENIX_V1_READINESS/PROBLEMS_FIXED.md)
- [Remaining risks](./PROJECT_PHOENIX_V1_READINESS/REMAINING_RISKS.md)
- [Quality reviews](./PROJECT_PHOENIX_V1_READINESS/REVIEWS/)

Project Phoenix is a **release-readiness** program: audit, dedupe, optimize, validate, and score the existing headless stack. Package version at Phoenix cut `1.0.0-rc.1`, flag `phoenix.v1.readiness`. Label: **Domain Platform V1.0 RC**. Product UI ships in [V1 Production Program](./V1_PRODUCTION_PROGRAM/) (`1.0.0-rc.2`).

## Sprint X.4 quick links

- [Overview](./SPRINT_X4_PROJECT_OLYMPUS/README.md)
- [Architecture](./SPRINT_X4_PROJECT_OLYMPUS/ARCHITECTURE.md)
- [Improvement index (1–30)](./SPRINT_X4_PROJECT_OLYMPUS/IMPROVEMENT_INDEX.md)
- [Product readiness](./SPRINT_X4_PROJECT_OLYMPUS/PRODUCT_READINESS.md)
- [Release notes](./SPRINT_X4_PROJECT_OLYMPUS/RELEASE_NOTES.md)
- [Quality reviews](./SPRINT_X4_PROJECT_OLYMPUS/REVIEWS/)

Sprint X.4 adds **Project Olympus** (`createProjectOlympus` / `createStudioUnification`) — unification adapters, UX policies, performance budgets, and runnable consistency/creator-journey audits. Version `0.5.3`, flag `olympus.sprint.x4`. No new major features; wires existing modules without duplicate registries.

## Sprint X.3 quick links

- [Overview](./SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/README.md)
- [Release notes](./SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/RELEASE_NOTES.md)
- [Module index (1–30)](./SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/MODULE_INDEX.md)
- [Standards](./SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/STANDARDS.md)
- [Quality reviews](./SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/REVIEWS/)

Sprint X.3 adds **Creator Experience Excellence** (`createCreatorExperienceExcellence` / `createCreatorExperienceLayer`) — headless onboarding, productivity, workflow, help, quality UX, and customization. Version `0.5.2`, flag `creator-experience.sprint.x3`. Tips are dismissible and non-blocking (SIL-aligned). No new editing engines or marketplace expansion.

## Phase X.2 quick links

- [Overview](./PHASE_X2_STUDIO_INTELLIGENCE_LAYER/README.md)
- [Architecture](./PHASE_X2_STUDIO_INTELLIGENCE_LAYER/ARCHITECTURE.md)
- [Standards (SIL principles)](./PHASE_X2_STUDIO_INTELLIGENCE_LAYER/STANDARDS.md)
- [Module index (1–30)](./PHASE_X2_STUDIO_INTELLIGENCE_LAYER/MODULE_INDEX.md)
- [Quality reviews](./PHASE_X2_STUDIO_INTELLIGENCE_LAYER/REVIEWS/)

Phase X.2 adds the **Studio Intelligence Layer** (`createStudioIntelligenceLayer` / `createSIL`) — deterministic, rule-based lifecycle assistance with dismissible, non-blocking suggestions. Version `0.5.1`, flag `studio-intelligence.phase.x2`. No LLM prompts, no cloud AI, no UI, no mandatory assistance.

## Sprint X.1 quick links

- [Overview](./SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/README.md)
- [Standards index (1–40)](./SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/STANDARDS_INDEX.md)
- [Studio identity](./SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/STUDIO_IDENTITY.md)
- [Quality reviews](./SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/REVIEWS/)

Sprint X.1 defines the permanent **Arjun Design Language (ADL)** and **Arjun Motion Language (AML)**—typography, color, space, elevation, surfaces, icons, grid, responsive, theme, accessibility, motion, component rules, and experience rules—for every future screen and workspace. Documentation/standards only; no UI implementation, no framework-specific code, no product version bump. Canonical over placeholder `design-system/` until implementation sprints map `adl.*` / `aml.*` tokens.

## Release 0.5 quick links

- [Overview](./RELEASE_0.5_CREATOR_ECONOMY_FOUNDATION/README.md)
- [Release notes](./RELEASE_0.5_CREATOR_ECONOMY_FOUNDATION/RELEASE_NOTES.md)

Release 0.5 adds the **Creator Economy Foundation** (`createCreatorEconomyFoundation`) for identity, marketplace catalogs, trust, business ledgers, discovery, and governance. Version `0.5.0`, flag `creator-economy.release.0.5`. No payment gateways.

## Release 0.4 quick links

- [Overview](./RELEASE_0.4_UNIFIED_CREATIVE_PROJECT/README.md)
- [Release notes](./RELEASE_0.4_UNIFIED_CREATIVE_PROJECT/RELEASE_NOTES.md)

Release 0.4 adds the **Unified Creative Project** (`createUnifiedCreativeProject`) so Video, Audio, and Design workspaces operate inside one project with shared assets, workflow, export, and insights. Version `0.4.0`, flag `unified-creative-project.release.0.4`.

## Release 0.2 quick links

- [Overview](./RELEASE_0.2_PROFESSIONAL_AUDIO_WORKSPACE/README.md)
- [Release notes](./RELEASE_0.2_PROFESSIONAL_AUDIO_WORKSPACE/RELEASE_NOTES.md)

Release 0.2 adds the **Professional Audio Workspace** (`src/audio-editing/`, `createAudioWorkspace`) as its own workspace kind. It reuses Studio Kernel, Workspace Framework, Project & Asset Foundation, Media Engine timeline primitives, and Collaboration. Version `0.2.0`, flag `audio-editing.release.0.2`. Scope excludes native mic I/O, pro DSP libraries, real encode, and multi-user live edit sync. Release 0.1 video workspace is unchanged.

## Release 0.1 quick links

- [Overview](./RELEASE_0.1_PROFESSIONAL_VIDEO_WORKSPACE_BETA/README.md)
- [Release notes](./RELEASE_0.1_PROFESSIONAL_VIDEO_WORKSPACE_BETA/RELEASE_NOTES.md)
- [Beta readiness checklist](./RELEASE_0.1_PROFESSIONAL_VIDEO_WORKSPACE_BETA/BETA_READINESS_CHECKLIST.md)

Release 0.1 hardens the **Professional Video Workspace** for beta creators (timeline performance, 10k+ clips, memory, smart cache, background asset loading, autosave/session restore, error recovery, keyboard/a11y/UX polish, cross-platform helpers, logging/diagnostics, crash hooks, beta feedback). It **extends** `src/video-editing/` in place — no parallel editor package. Version `0.1.0`, flag `video-editing.release.0.1`. Scope excludes Advanced VFX, Motion Graphics, AI Editing, Marketplace, Publishing, Cloud Rendering, multi-user edit sync, and Advanced Color Grading.

## Sprint 19 quick links

- [Overview](./SPRINT_19_VIDEO_EDITING_WORKSPACE_V2/README.md)

Sprint 19 extends the **Video Editing Workspace** into a professional V2 environment (multi-track lock/hide/color/folders, snapping/markers/ruler/minimap, slip/slide/roll, clip linking, nested sequences, preview fullscreen/loop/frame-step/rate, audio waveforms/meters/fades, crash recovery/auto-backup/session restore, proxy-aware performance, keyboard-first a11y). It **extends** `src/video-editing/` in place — no parallel editor package. Scope excludes Advanced VFX, Motion Graphics, AI Editing, Marketplace, Publishing, Cloud Rendering, multi-user edit sync, and Advanced Color Grading.

## Sprint 18 quick links

- [Overview](./SPRINT_18_VIDEO_EDITING_WORKSPACE_V1/README.md)

Sprint 18 implements the **Video Editing Workspace V1** (timeline session, tracks/clips, playhead, zoom, trim/split/ripple, preview/inspector/media bin, undo/redo, autosave, verification) as a headless editing engine wired to the Sprint 12 workspace shell. It **extends** the Sprint 14 timeline data model. Scope excludes Advanced VFX, Motion Graphics, AI Editing, Marketplace, Publishing, Cloud Rendering, multi-user edit sync, and Advanced Color Grading.

## Sprint 17 quick links

- [Overview](./SPRINT_17_E2E_CREATOR_WORKFLOW/README.md)

Sprint 17 implements the **first end-to-end creator delivery workflow** (10 ordered steps from create project through archive) as an orchestrator that **reuses** Sprints 10–15 foundations. Sprint 16 was absent; only minimal creator-workflow scaffolding (step catalog) was added. Scope excludes Timeline Editing, Video Effects, Rendering Engine, Marketplace, Publishing, and AI Editing.

## Sprint 15 quick links

- [Overview](./SPRINT_15_COLLABORATION_REVIEW_FOUNDATION/README.md)

Sprint 15 implements the **Collaboration & Review Foundation** (collaboration contexts, team membership, roles/permissions, comments, annotations, review sessions, approvals, tasks, activity, presence, notification routing, mentions, review history, audit, health) as headless TypeScript services. Scope excludes Editor, Rendering, Marketplace, Publishing, AI Editing, Effects, Authentication product, and billing. No real websocket infra.

## Sprint 14 quick links

- [Overview](./SPRINT_14_MEDIA_ENGINE_FOUNDATION/README.md)

Sprint 14 implements the **Media Engine Foundation** (media registry linked to assets, format/codec/resolution catalogs, validation, metadata/thumbnail/preview/proxy stubs, pipeline orchestration, background queue, status, diagnostics, health, and a timeline **data model only**) as headless TypeScript services. Scope excludes Video/Audio Editor, Rendering UI, Marketplace, Publishing, AI Editing, Effects, Transitions, Authentication, and billing. No real ffmpeg/native codecs.

## Sprint 13 quick links

- [Overview](./SPRINT_13_PROJECT_ASSET_FOUNDATION/README.md)

Sprint 13 implements the **Project & Asset Foundation** (projects, workspace–project links, folders, assets, metadata, tagging, search, versions, import/export queue stubs, recent/favorites/collections, archive, health) as headless TypeScript services on the Sprint 10 kernel and Sprint 12 workspace framework. Scope excludes Editor, Marketplace, AI Editing, Rendering, Authentication, and billing. Media Engine Foundation lands separately in Sprint 14.

## Sprint 12 quick links

- [Overview](./SPRINT_12_WORKSPACE_FRAMEWORK/README.md)

Sprint 12 implements the **Workspace Framework** (studio shell, navigation, multi-workspace, layout/dock/panel/window models, commands/shortcuts, notifications/activity, preferences, theme, accessibility) as headless TypeScript services on top of the Sprint 10 kernel. Sprint 11 is absent; no fake Sprint 11 was invented. Scope excludes Editor, Timeline, Marketplace, Media Engine, Asset Library, AI, and Authentication.

## Sprint 10 quick links

- [Overview](./SPRINT_10_STUDIO_KERNEL/README.md)

Sprint 10 implements the **Studio Kernel** (M0 / TL2 substrate): registries, event bus, feature flags, configuration, plugin lifecycle hooks, and health. Source lives under [`src/kernel/`](../src/kernel/).

## Sprint 9 quick links

- [Overview](./SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/README.md)
- [Method](./SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/METHOD.md)
- [Business operating modules](./SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/BUSINESS_OPERATING_MODULES.md)
- [Integrated operating model](./SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/INTEGRATED_OPERATING_MODEL.md)
- [Value → revenue map](./SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/VALUE_TO_REVENUE_MAP.md)
- [Sprint 8 → business map](./SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/SPRINT8_TO_BUSINESS_MAP.md)
- [Participant economics](./SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/PARTICIPANT_ECONOMICS.md)
- [Assumptions and gaps](./SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/ASSUMPTIONS_AND_GAPS.md)

Sprint 9 designs the **business & growth operating model** for the Studio OS + ecosystem (monetization, marketplace economy, participant programs, customer lifecycle, trust ops, scale economics, sustainability). Documentation only—no UI, APIs, implementation, or technology selection. Aligns with Sprint 8 E1/E5; no Sprint 7 dependency.

## Sprint 8 quick links

- [Overview](./SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/README.md)
- [Method](./SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/METHOD.md)
- [Ecosystem modules](./SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/ECOSYSTEM_MODULES.md)
- [Integrated ecosystem model](./SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/INTEGRATED_ECOSYSTEM_MODEL.md)
- [Participant model](./SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/PARTICIPANT_MODEL.md)
- [Sprint 5/6 → ecosystem map](./SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/SPRINT5_6_TO_ECOSYSTEM_MAP.md)
- [Assumptions and gaps](./SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/ASSUMPTIONS_AND_GAPS.md)

Sprint 8 designs the **integrated creative asset & ecosystem architecture** inside the Sprint 5 product OS (marketplaces, libraries, learning, community, publishing integrations, licensing, revenue, moderation, governance). Documentation only—no UI, APIs, implementation, or technology selection. Proceeds from Sprints 1–6; no dependency on a missing Sprint 7 deliverable.

## Sprint 6 quick links

- [Overview](./SPRINT_6_TECHNICAL_ARCHITECTURE/README.md)
- [Method](./SPRINT_6_TECHNICAL_ARCHITECTURE/METHOD.md)
- [System layers](./SPRINT_6_TECHNICAL_ARCHITECTURE/SYSTEM_LAYERS.md)
- [Modules → tech map](./SPRINT_6_TECHNICAL_ARCHITECTURE/MODULES_TO_TECH_MAP.md)
- [Overall system architecture](./SPRINT_6_TECHNICAL_ARCHITECTURE/01_OVERALL_SYSTEM_ARCHITECTURE.md)
- [Quality attributes](./SPRINT_6_TECHNICAL_ARCHITECTURE/QUALITY_ATTRIBUTES.md)
- [Assumptions and open decisions](./SPRINT_6_TECHNICAL_ARCHITECTURE/ASSUMPTIONS_AND_OPEN_DECISIONS.md)

Sprint 6 designs the **vendor-neutral technical architecture** that can realize the Sprint 5 product OS (modules M0–M13)—layers, engines, domain services, storage planes, events, security, and quality attributes only. No product code, UI, APIs, database schemas, or framework/package selection.

## Sprint 5 quick links

- [Overview](./SPRINT_5_PRODUCT_ARCHITECTURE/README.md)
- [Method](./SPRINT_5_PRODUCT_ARCHITECTURE/METHOD.md)
- [Product vision](./SPRINT_5_PRODUCT_ARCHITECTURE/PRODUCT_VISION.md)
- [Product pillars](./SPRINT_5_PRODUCT_ARCHITECTURE/PRODUCT_PILLARS.md)
- [Core product modules](./SPRINT_5_PRODUCT_ARCHITECTURE/CORE_PRODUCT_MODULES.md)
- [Integrated OS model](./SPRINT_5_PRODUCT_ARCHITECTURE/INTEGRATED_OS_MODEL.md)
- [Sprint 4 → modules map](./SPRINT_5_PRODUCT_ARCHITECTURE/SPRINT4_TO_MODULES_MAP.md)
- [Product boundaries](./SPRINT_5_PRODUCT_ARCHITECTURE/PRODUCT_BOUNDARIES.md)
- [Assumptions and gaps](./SPRINT_5_PRODUCT_ARCHITECTURE/ASSUMPTIONS_AND_GAPS.md)

Sprint 5 designs Arjun Automation Studio as **one integrated operating system** for creative work automation/orchestration. It composes foundation docs, Sprint 2 industry research, Sprint 3 problems, and Sprint 4 capabilities/solutions into product architecture only—no code, UI, APIs, or databases.

## Sprint 4 quick links

- [Overview](./SPRINT_4_SOLUTION_ARCHITECTURE/README.md)
- [Method](./SPRINT_4_SOLUTION_ARCHITECTURE/METHOD.md)
- [Problem → solution index](./SPRINT_4_SOLUTION_ARCHITECTURE/PROBLEM_TO_SOLUTION_INDEX.md)
- [Capability groups](./SPRINT_4_SOLUTION_ARCHITECTURE/CAPABILITY_GROUPS.md)
- [Capabilities](./SPRINT_4_SOLUTION_ARCHITECTURE/capabilities/)
- [Cross-cutting workflows](./SPRINT_4_SOLUTION_ARCHITECTURE/CROSS_CUTTING_WORKFLOWS.md)
- [Dependency map](./SPRINT_4_SOLUTION_ARCHITECTURE/DEPENDENCY_MAP.md)
- [Assumptions and gaps](./SPRINT_4_SOLUTION_ARCHITECTURE/ASSUMPTIONS_AND_GAPS.md)

Sprint 4 is workflow-oriented solution architecture only. It does not implement product code, UI, APIs, or schemas. It consumes Sprint 2 industry research and Sprint 3 P0/P1 problems.

**Observation / context date:** 2026-08-05
