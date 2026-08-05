# Priority Model — Impact × Frequency

**Sprint:** 3  
**Purpose:** Make problem ranking comparable across professions without pretending to be a new primary survey.

## Scoring dimensions

### Impact (consequence if the problem occurs)

| Level | Definition |
|-------|------------|
| **High** | Missed deadlines, major rework, lost revenue, compliance/security exposure, burnout severe enough to stop work, or brand/client trust damage |
| **Medium** | Meaningful delay or quality risk; recurring unpaid friction; tool switching cost; partial brand inconsistency |
| **Low** | Annoyance or occasional inefficiency with limited downstream cost |

### Frequency (how often the problem shows up)

| Level | Definition |
|-------|------------|
| **High** | Daily/near-daily for the role, or cited as top pain in multiple independent sources |
| **Medium** | Weekly/per-project; appears consistently but not every task |
| **Low** | Occasional / specialized contexts (e.g., large enterprise only, or rare formats) |

## Combined priority bands

| Band | Combinations | Use in summaries |
|------|--------------|------------------|
| **P0 — Critical** | High×High | Top of profession priority summary |
| **P1 — Major** | High×Medium or Medium×High | Next tier |
| **P2 — Material** | Medium×Medium or High×Low | Important but narrower |
| **P3 — Niche / Monitor** | Medium×Low, Low×Medium, Low×Low | Documented; lower urgency |

## Ranking rules inside a profession file

1. Priority summary lists **top problems** sorted P0 → P1 → P2.
2. Each listed problem includes Impact, Frequency, band, short rationale, and evidence label (Verified / Reported / Assumption).
3. When two problems share a band, prefer the one with stronger **Verified** evidence, then broader cross-source corroboration.
4. Section body may include lower-band items; the summary is the ranked shortlist.

## What this model is not

- Not a statistically representative AAS survey.
- Not a commitment that AAS will solve P0 items first.
- Not interchangeable with Sprint 2 platform rankings (different unit of analysis: professions vs tools).

## Example

| Problem | Impact | Frequency | Band |
|---------|--------|-----------|------|
| Approval bottlenecks longer than edit time | High | High | P0 |
| Occasional obscure codec delivery failure | Medium | Low | P3 |
