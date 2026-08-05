# Sprint 3 — Creative Professionals Problem Database

**Status:** Complete (research-only)  
**Observation window:** Public web sources and Sprint 2 cross-references reviewed on **2026-08-05** (UTC+5:30 context).  
**Product context:** Arjun Automation Studio (enterprise automation studio; see `docs/MISSION.md`, `docs/VISION.md`, `docs/PRODUCT_PHILOSOPHY.md`).

## Purpose

Document real-world problems faced by creative professionals across twelve required professions, organized into twenty consistent dimensions each—prioritized by impact and frequency, with verified findings separated from reported sentiment and assumptions.

This sprint produces a **problem database**, not a product backlog. It does not implement UI, APIs, features, or application code.

## Scope

| Included | Excluded |
|----------|----------|
| Profession-by-profession problem research under `professions/` | Product UI, APIs, features, or source code |
| Evidence-cited problems with priority tags | Package installs or dependency changes |
| Cross-cutting themes and master problem index | Invented AAS feature commitments |
| Method, priority model, and master sources | Proprietary content copied wholesale |

## How to read this database

1. Start with [PRIORITY_MODEL.md](./PRIORITY_MODEL.md) for impact × frequency tags.
2. Read [RESEARCH_METHOD.md](./RESEARCH_METHOD.md) for evidence tiers and limits.
3. Open a profession file under [professions/](./professions/) for the twenty dimensions.
4. Use [CROSS_CUTTING_PROBLEMS.md](./CROSS_CUTTING_PROBLEMS.md) and [PROBLEM_INDEX.md](./PROBLEM_INDEX.md) for shared patterns.
5. Trace citations via [SOURCES.md](./SOURCES.md).

## Evidence labels (every profession file)

| Label | Meaning |
|-------|---------|
| **Verified** | Supported by industry surveys, official docs, reputable trade reporting, or Sprint 2 evidence with citation |
| **Reported** | Aggregate user sentiment from forums, reviews, practitioner blogs—useful but self-selected |
| **Assumption / Insufficient public evidence** | Plausible but not verified in public sources; must not be treated as fact |

## Priority tags

Problems use **Impact** (High / Medium / Low) × **Frequency** (High / Medium / Low). See [PRIORITY_MODEL.md](./PRIORITY_MODEL.md).

Each profession file opens with a **Priority summary** ranking top problems by that model.

## Deliverables

| Path | Description |
|------|-------------|
| [RESEARCH_METHOD.md](./RESEARCH_METHOD.md) | How research was conducted and limited |
| [SOURCES.md](./SOURCES.md) | Master source list with access dates |
| [PRIORITY_MODEL.md](./PRIORITY_MODEL.md) | Impact × frequency ranking rules |
| [CROSS_CUTTING_PROBLEMS.md](./CROSS_CUTTING_PROBLEMS.md) | Problems shared across professions |
| [PROBLEM_INDEX.md](./PROBLEM_INDEX.md) | Master index of top problems |
| [professions/](./professions/) | One kebab-case file per profession (20 sections each) |

## Professions covered

1. [Video Editors](./professions/video-editors.md)
2. [YouTubers](./professions/youtubers.md)
3. [Content Creators](./professions/content-creators.md)
4. [Designers](./professions/designers.md)
5. [Photographers](./professions/photographers.md)
6. [Animators](./professions/animators.md)
7. [Motion Designers](./professions/motion-designers.md)
8. [Filmmakers](./professions/filmmakers.md)
9. [Creative Agencies](./professions/creative-agencies.md)
10. [Marketing Teams](./professions/marketing-teams.md)
11. [Freelancers](./professions/freelancers.md)
12. [Enterprise Creative Teams](./professions/enterprise-creative-teams.md)

## Section template (every profession file)

1. Daily workflow  
2. Biggest frustrations  
3. Time-consuming tasks  
4. Repetitive work  
5. Collaboration problems  
6. File management problems  
7. Review & approval problems  
8. Asset management problems  
9. Version control issues  
10. Export & delivery issues  
11. Client communication issues  
12. AI limitations  
13. Performance issues  
14. Cost issues  
15. Learning curve issues  
16. Team management issues  
17. Security concerns  
18. Enterprise challenges  
19. Accessibility issues  
20. Opportunities where Arjun Automation Studio can provide a unique solution  

Section 20 states **opportunity hypotheses** grounded in verified/reported problems and AAS foundation themes (clarity, governance, design–ops connection, ownership, progressive complexity). It does **not** commit shipped features.

## Relationship to Sprint 2

Sprint 2 mapped creative **platforms**. Sprint 3 maps creative **profession problems**. Sprint 2 platform weaknesses, user-hate themes, and comparison-matrix patterns are one evidence source among others—cited as Sprint 2 where used.

## Limitations

- Public information and aggregate surveys only; no original AAS user interviews in this sprint.
- Vendor/agency blogs may emphasize problems their products solve—treated carefully and labeled.
- Priorities are research judgments from evidence density and stated survey magnitude, not a new primary survey.
- Market conditions (pricing, AI credits, platform algorithms) change; observation date is 2026-08-05.
