# Roadmap

This folder is reserved for future phased planning, milestone definitions, and roadmap artifacts for Arjun Automation Studio.

High-level phase themes appear in `docs/PRODUCT_SCOPE.md`. Detailed roadmap content will be added in later phases.

## Research pointer

**Sprint 2 — Global Creative Industry Research** is complete as a research-only deliverable. Findings live under [`research/SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/`](../research/SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/). No product feature roadmap is defined by that sprint.

**Sprint 3 — Creative Professionals Problem Database** is complete as a research-only deliverable. Findings live under [`research/SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/`](../research/SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/). It documents profession problems and opportunity hypotheses only—not a committed feature roadmap.

**Sprint 4 — Solution Architecture** is complete as architecture / solution design documentation only. Deliverables live under [`architecture/SPRINT_4_SOLUTION_ARCHITECTURE/`](../architecture/SPRINT_4_SOLUTION_ARCHITECTURE/). It maps Sprint 3 P0/P1 problems to workflow solutions and platform capability groups—not a feature roadmap or implementation plan.

**Sprint 5 — Product Architecture** is complete as product architecture documentation only. Deliverables live under [`architecture/SPRINT_5_PRODUCT_ARCHITECTURE/`](../architecture/SPRINT_5_PRODUCT_ARCHITECTURE/). It defines the integrated OS model (vision, pillars, modules, journeys, workflows, extensibility, boundaries)—not a feature roadmap, UI design, API design, or implementation plan.

**Sprint 6 — Technical Architecture** is complete as technical architecture documentation only. Deliverables live under [`architecture/SPRINT_6_TECHNICAL_ARCHITECTURE/`](../architecture/SPRINT_6_TECHNICAL_ARCHITECTURE/). It defines system layers, engines, domain/service concerns, storage planes, events, security, and quality attributes to realize the Sprint 5 product OS—not a feature roadmap, UI design, API design, database schema, framework selection, or implementation plan.

**Sprint 7** is not present in this repository. No Sprint 7 roadmap dependency is assumed.

**Sprint 8 — Global Creative Asset & Ecosystem Architecture** is complete as ecosystem architecture documentation only. Deliverables live under [`architecture/SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/`](../architecture/SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/). It defines the integrated Studio ecosystem (marketplaces, libraries, learning, community, publishing integrations, licensing, revenue sharing, moderation, governance) as part of one OS—not a feature roadmap, UI design, API design, technology selection, or implementation plan.

**Sprint 9 — Business & Growth Operating Model** is complete as business architecture / operating model documentation only. Deliverables live under [`architecture/SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/`](../architecture/SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/). It defines monetization, marketplace economy, participant programs, customer lifecycle, trust ops, scale economics, and sustainability for one Studio OS + ecosystem—not a feature roadmap, UI/pricing pages, API design, technology selection, or implementation plan.

**Sprint 10 — Studio Kernel Implementation** is the first implementation sprint. The TypeScript Studio Kernel (M0 substrate) landed under [`src/kernel/`](../src/kernel/) with notes in [`architecture/SPRINT_10_STUDIO_KERNEL/`](../architecture/SPRINT_10_STUDIO_KERNEL/). Scope is kernel registries, event bus, feature flags, config, plugins lifecycle hooks, and health only—not Editor, Marketplace, AI, auth, UI apps, or business modules.

**Sprint 11** is not present in this repository. No Sprint 11 dependency is assumed.

**Sprint 12 — Workspace Framework Implementation** builds on Sprint 10. Headless TypeScript workspace services landed under [`src/workspace/`](../src/workspace/) with notes in [`architecture/SPRINT_12_WORKSPACE_FRAMEWORK/`](../architecture/SPRINT_12_WORKSPACE_FRAMEWORK/). Scope is studio shell, navigation, multi-workspace, layout/dock/panel/window models, command palette, shortcuts, notifications/activity, preferences, theme, and accessibility—not Editor, Timeline, Marketplace, Media Engine, Asset Library, AI, auth, or business modules.

**Sprint 13 — Project & Asset Foundation Implementation** builds on Sprints 10 and 12. Headless TypeScript project/asset services landed under [`src/project-asset-foundation/`](../src/project-asset-foundation/) with notes in [`architecture/SPRINT_13_PROJECT_ASSET_FOUNDATION/`](../architecture/SPRINT_13_PROJECT_ASSET_FOUNDATION/). Scope is project registry, workspace projects, folders, asset registry/metadata/tags/search, version history, import/export queue stubs, recent/favorites/collections, archive, and asset health—not Editor, Marketplace, AI Editing, Rendering, auth, or billing.

**Sprint 14 — Media Engine Foundation Implementation** builds on Sprints 10 and 13. Headless TypeScript media engine services landed under [`src/media-engine/`](../src/media-engine/) with notes in [`architecture/SPRINT_14_MEDIA_ENGINE_FOUNDATION/`](../architecture/SPRINT_14_MEDIA_ENGINE_FOUNDATION/). Scope is media registry, pipeline, metadata/thumbnail/preview/proxy stubs, validation, format/codec/resolution catalogs, timeline **data model only**, proxy manager, background queue, status, diagnostics, and health—not Video/Audio Editor, Rendering UI, Marketplace, Publishing, AI Editing, Effects, Transitions, auth, or billing.

**Sprint 15 — Collaboration & Review Foundation Implementation** builds on Sprints 10 and 12 (with work-object refs aligned to Sprint 13 and optional timeline position data from Sprint 14). Headless TypeScript collaboration services landed under [`src/collaboration/`](../src/collaboration/) with notes in [`architecture/SPRINT_15_COLLABORATION_REVIEW_FOUNDATION/`](../architecture/SPRINT_15_COLLABORATION_REVIEW_FOUNDATION/). Scope is collaboration registry, team membership, roles/permissions, comments, annotations, review sessions, approvals, tasks, activity, presence, notification routing, mentions, review history, audit, and health—not Editor, Rendering, Marketplace, Publishing, AI Editing, Effects, Authentication product, or billing.

**Sprint 16 — Creator Workflow Foundation** was **not present** in this repository as a full sprint. Minimal scaffolding (`src/creator-workflow/` step catalog) was added only as needed for Sprint 17.

**Sprint 17 — First End-to-End Creator Workflow** builds on Sprints 10–15 (+ Sprint 16 scaffolding). Headless TypeScript orchestration landed under [`src/creator-e2e-workflow/`](../src/creator-e2e-workflow/) with notes in [`architecture/SPRINT_17_E2E_CREATOR_WORKFLOW/`](../architecture/SPRINT_17_E2E_CREATOR_WORKFLOW/). Scope is the 10-step creator delivery workflow (create → import → validate → organize → work queue → assign → review readiness → deliverable package → export → archive)—not Timeline Editing, Video Effects, Rendering Engine, Marketplace, Publishing, or AI Editing.

**Sprint 18 — Video Editing Workspace V1** builds on Sprints 10–15 (especially Workspace Framework + Media Engine timeline data model). Headless TypeScript editing services landed under [`src/video-editing/`](../src/video-editing/) with notes in [`architecture/SPRINT_18_VIDEO_EDITING_WORKSPACE_V1/`](../architecture/SPRINT_18_VIDEO_EDITING_WORKSPACE_V1/). Scope is usable V1 timeline editing (tracks/clips/playhead/zoom/trim/split/ripple, preview/inspector/media bin, undo/redo, autosave, workspace verification)—not Advanced VFX, Motion Graphics, AI Editing, Marketplace, Publishing, Cloud Rendering, multi-user edit sync, or Advanced Color Grading.

**Sprint 19 — Professional Video Editing Workspace V2** extends Sprint 18 in place under [`src/video-editing/`](../src/video-editing/) with notes in [`architecture/SPRINT_19_VIDEO_EDITING_WORKSPACE_V2/`](../architecture/SPRINT_19_VIDEO_EDITING_WORKSPACE_V2/). Scope is professional workflow quality (multi-track lock/hide/color/folders, snapping/markers/ruler/minimap, slip/slide/roll, clip linking, nested sequences, preview fullscreen/loop/frame-step, audio waveforms/meters/fades, recovery/backup/restore, proxy-aware performance, keyboard-first a11y)—not Advanced VFX, Motion Graphics, AI Editing, Marketplace, Publishing, Cloud Rendering, multi-user edit sync, or Advanced Color Grading.

**Release 0.1 — Professional Video Workspace Beta** hardens Sprint 18/19 in place under [`src/video-editing/`](../src/video-editing/) with notes in [`architecture/RELEASE_0.1_PROFESSIONAL_VIDEO_WORKSPACE_BETA/`](../architecture/RELEASE_0.1_PROFESSIONAL_VIDEO_WORKSPACE_BETA/). Scope is product hardening for beta creators (timeline performance, 10k+ clips, memory, smart cache, background asset loading, autosave/session restore, error recovery, keyboard/a11y/UX polish, cross-platform validation, logging/diagnostics, crash hooks, beta feedback)—not Advanced VFX, Motion Graphics, AI Editing, Marketplace, Publishing, Cloud Rendering, multi-user edit sync, or Advanced Color Grading.

**Release 0.2 — Professional Audio Workspace** adds [`src/audio-editing/`](../src/audio-editing/) with notes in [`architecture/RELEASE_0.2_PROFESSIONAL_AUDIO_WORKSPACE/`](../architecture/RELEASE_0.2_PROFESSIONAL_AUDIO_WORKSPACE/).

**Release 0.3 — Professional Design Workspace** adds [`src/design-editing/`](../src/design-editing/) with notes in [`architecture/RELEASE_0.3_PROFESSIONAL_DESIGN_WORKSPACE/`](../architecture/RELEASE_0.3_PROFESSIONAL_DESIGN_WORKSPACE/).

**Release 0.4 — Unified Creative Project** adds [`src/unified-creative-project/`](../src/unified-creative-project/) with notes in [`architecture/RELEASE_0.4_UNIFIED_CREATIVE_PROJECT/`](../architecture/RELEASE_0.4_UNIFIED_CREATIVE_PROJECT/). Scope is one project context hosting Video, Audio, and Design workspaces with shared assets, workflow, export, and insights—not a duplicated editor stack, marketplace, publishing, or realtime multi-user co-editing.

**Release 0.5 — Creator Economy Foundation** adds [`src/creator-economy/`](../src/creator-economy/) with notes in [`architecture/RELEASE_0.5_CREATOR_ECONOMY_FOUNDATION/`](../architecture/RELEASE_0.5_CREATOR_ECONOMY_FOUNDATION/). Scope is creator identity, marketplace catalogs, trust, business domain ledgers, discovery, and governance—not payment gateways, real commerce, or storefront UI.

**Sprint X.1 — Arjun Design Language (ADL) + Arjun Motion Language (AML)** opens Phase X (World-Class Experience Program) as experience architecture / standards documentation only. Deliverables live under [`architecture/SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/`](../architecture/SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/). Scope is the permanent visual and interaction language (40 standards across ADL, AML, components, and experience, plus five quality reviews)—not UI redesign, React/CSS/token packages, or product code.

**Phase X.2 — Studio Intelligence Layer (SIL)** adds [`src/studio-intelligence/`](../src/studio-intelligence/) with notes in [`architecture/PHASE_X2_STUDIO_INTELLIGENCE_LAYER/`](../architecture/PHASE_X2_STUDIO_INTELLIGENCE_LAYER/). Scope is deterministic orchestration intelligence across the creative project lifecycle (30 modules, dismissible non-blocking suggestions, human-in-control policy)—not a chatbot, LLM prompts, cloud AI, or UI.

**Sprint X.3 — Creator Experience Excellence** adds [`src/creator-experience/`](../src/creator-experience/) with notes in [`architecture/SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/`](../architecture/SPRINT_X3_CREATOR_EXPERIENCE_EXCELLENCE/). Scope is headless experience orchestration (onboarding, productivity, workflow, help, quality UX, customization; 30 modules; dismissible non-blocking tips; optional SIL integration)—not new editing engines, marketplace expansion, or React UI.

**Sprint X.4 — Project Olympus (Product Excellence Program)** adds [`src/olympus/`](../src/olympus/) with notes in [`architecture/SPRINT_X4_PROJECT_OLYMPUS/`](../architecture/SPRINT_X4_PROJECT_OLYMPUS/). Scope is unification adapters, UX policies, performance budgets, and runnable consistency/creator-journey audits that wire existing modules into one experience—not new major features, UI frameworks, or competing registries.

**Project Phoenix — Domain Platform V1.0 RC** hardens the existing stack for release readiness (`architecture/PROJECT_PHOENIX_V1_READINESS/`, thin `src/phoenix/` gate). Scope is audit/dedupe/optimize/validate/score across programs 1–25—not new creative engines, payments, or product UI. Package `1.0.0-rc.1`; product UI V1 is not claimed.

**V1 Production Program — Product UI RC (1.0.0-rc.2)** delivers the Forge app (apps/studio), Programs A–E docs under architecture/V1_PRODUCTION_PROGRAM/, and src/v1-production/ readiness. Extends Olympus + Phoenix; preserves Phoenix harness. Run with npm run dev:studio. Payments remain simulated.
