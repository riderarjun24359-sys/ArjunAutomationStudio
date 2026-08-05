# Research

Discovery notes, user research, interviews, and market or competitive research related to Arjun Automation Studio.

## Sprint index

| Sprint | Status | Location |
|--------|--------|----------|
| Sprint 2 — Global Creative Industry Research | Complete (research-only) | [SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/](./SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/) |
| Sprint 3 — Creative Professionals Problem Database | Complete (research-only) | [SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/](./SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/) |

### Sprint 2 quick links

- [Overview](./SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/README.md)
- [Research method](./SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/RESEARCH_METHOD.md)
- [Platforms](./SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/platforms/)
- [Comparison matrix](./SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/COMPARISON_MATRIX.md)
- [Sources](./SPRINT_2_GLOBAL_CREATIVE_INDUSTRY/SOURCES.md)

Sprint 2 is structured competitive/market research only. It does not implement product features, UI, APIs, or application code.

### Sprint 3 quick links

- [Overview](./SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/README.md)
- [Research method](./SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/RESEARCH_METHOD.md)
- [Priority model](./SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/PRIORITY_MODEL.md)
- [Professions](./SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/professions/)
- [Cross-cutting problems](./SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/CROSS_CUTTING_PROBLEMS.md)
- [Problem index](./SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/PROBLEM_INDEX.md)
- [Sources](./SPRINT_3_CREATIVE_PROFESSIONALS_PROBLEM_DATABASE/SOURCES.md)

Sprint 3 is a profession-oriented problem database only. It does not implement product features, UI, APIs, or application code.

### Downstream consumption

**Sprint 4 — Solution Architecture** consumes Sprint 2 platform research and Sprint 3 P0/P1 problems as inputs for workflow-oriented solution design. Architecture deliverables live under [`architecture/SPRINT_4_SOLUTION_ARCHITECTURE/`](../architecture/SPRINT_4_SOLUTION_ARCHITECTURE/) (not research).

**Sprint 5 — Product Architecture** consumes Sprint 2 positioning themes, Sprint 3 problem heat, and Sprint 4 capability/workflow solutions to design one integrated product OS. Deliverables live under [`architecture/SPRINT_5_PRODUCT_ARCHITECTURE/`](../architecture/SPRINT_5_PRODUCT_ARCHITECTURE/) (not research). Product architecture documentation only—no code, UI, APIs, or databases.

**Sprint 6 — Technical Architecture** consumes Sprints 1–5 (especially Sprint 5 modules/OS model) to define vendor-neutral technical architecture for realizing the product OS. Deliverables live under [`architecture/SPRINT_6_TECHNICAL_ARCHITECTURE/`](../architecture/SPRINT_6_TECHNICAL_ARCHITECTURE/) (not research). Technical architecture documentation only—no code, UI, APIs, database schemas, or framework/package selection.

**Sprint 8 — Global Creative Asset & Ecosystem Architecture** consumes foundation docs plus Sprints 2–6 (marketplace/ecosystem opportunity context from research; product/tech architecture for OS integration) to design the in-OS ecosystem (marketplaces, libraries, learning, community, publishing, licensing, revenue, moderation, governance). Deliverables live under [`architecture/SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/`](../architecture/SPRINT_8_GLOBAL_CREATIVE_ASSET_ECOSYSTEM/) (not research). Ecosystem architecture documentation only—no UI, APIs, implementation, or technology selection. No Sprint 7 deliverable is present in this repository; Sprint 8 does not invent one.

**Sprint 9 — Business & Growth Operating Model** consumes foundation docs, Sprint 3/4 value linkage, Sprint 5 product boundaries/modules, Sprint 8 ecosystem (especially E1/E5), and Sprint 6 only for cost/scalability *awareness*. Deliverables live under [`architecture/SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/`](../architecture/SPRINT_9_BUSINESS_GROWTH_OPERATING_MODEL/) (not research). Business architecture documentation only—no UI, APIs, implementation, or technology selection.
