# Cross-Cutting Problems

**Sprint:** 3  
**Observation window:** 2026-08-05  
**Rule:** Only themes appearing across **multiple professions** with evidence are listed. Profession-specific detail remains in `professions/*.md`.

## P0 themes (High impact × High frequency across roles)

### 1. Review & approval latency

| Evidence | Professions |
|----------|-------------|
| PlayPause / iconik ops themes; Frame.io category existence (Sprint 2) | Video editors, filmmakers, motion designers, agencies |
| Demand Metric/Sheet structured review correlation | Designers, marketing, agencies |
| Multi-stakeholder layers (Fieldtrip) | Marketing, enterprise creative |

**Pattern:** Work waits on unclear owners, dribbled feedback, and non-attached notes more than on craft execution.

### 2. Version / single-source-of-truth failure

| Evidence | Professions |
|----------|-------------|
| Content collab SSOT satisfaction gap (Demand Metric/Sheet) | Marketing, agencies, designers |
| VFX/anim wrong-version / asset chaos (Digikore, LucidLink) | Animators, filmmakers |
| `final_FINAL` culture (DAM agency lit) | Agencies, freelancers, photographers |

**Pattern:** Parallel copies diverge; “approved” is ambiguous.

### 3. Asset findability & variant explosion

| Evidence | Professions |
|----------|-------------|
| Cloudinary DAM Survey (51% resources, 48% variants, 57% multi-DAM) | Marketing, enterprise, agencies |
| Extreme Reach asset prep (93%) | Video, agencies, marketing |
| HoneyBook manual gallery handoff (95%) | Photographers, freelancers |

**Pattern:** Creating and locating the right asset for the right channel dominates calendars.

### 4. Human sustainability / burnout

| Evidence | Professions |
|----------|-------------|
| Tasty Edits 79% creator burnout | YouTubers, content creators |
| Always-on calendars + resource constraints (Cloudinary/Fieldtrip) | Marketing, enterprise |
| Utilization pressure (**Reported**) | Agencies, freelancers |

**Pattern:** Throughput expectations outrun recovery and process clarity.

## P1 themes

### 5. Tool & subscription sprawl + AI credit unpredictability

**Evidence:** Sprint 2 comparison matrix (credits/GPU across Descript, Runway, CapCut, Figma AI, Firefly); Cloudinary multi-DAM.  
**Professions:** Nearly all.  
**Pattern:** Cost and capability become operationally opaque.

### 6. Collaboration with externals (freelancers/vendors)

**Evidence:** DAM agency access themes; Upwork Enterprise security posture; Terms.Law AI training opt-outs.  
**Professions:** Agencies, enterprise, freelancers, filmmakers (VFX vendors).  
**Pattern:** Speed needs outsiders; risk needs least privilege and offboarding.

### 7. Performance of heavy creative software

**Evidence:** Sprint 2 Premiere/Figma/AE weaknesses; VFX storage guides.  
**Professions:** Editors, designers, motion, animators, filmmakers.  
**Pattern:** Hardware/proxy discipline is part of the job, not IT trivia.

### 8. Accessibility gaps (tools + deliverables)

**Evidence:** Adobe ACR “Does Not Support” without vision examples; WCAG-oriented authored-content risks; ADCanvas BLV authoring barriers.  
**Professions:** All producing digital media; acute for motion/video tool users.  
**Pattern:** Tools exclude disabled creators; deliverables often under-invest in captions/AD/contrast under deadline.

## Evidence caution

- Vendor blogs (DAM, review, storage) correctly describe real pain but sell solutions—labeled **Reported** unless backed by named surveys/cases.
- Secondary compilations (WiFiTalents, OmniBound) used only as supporting context.

## Implication for AAS opportunity framing (non-committal)

Cross-cutting P0s map cleanly to foundation themes: **ownership of approvals**, **inspectable versions/handoffs**, **governed automation of repetitive variants**, and **operational honesty** about cost/AI/risk—without claiming any shipped feature.
