# Research Method — Sprint 2

**Conducted:** 2026-08-05  
**Workspace:** `C:\Users\LENOVO\ArjunAutomationStudio`  
**Mode:** Research sprint only (no product code, UI, APIs, features, or package installs).

## 1. Inputs

1. **Foundation context** (for Section 15 relevance only):
   - `docs/MISSION.md`, `docs/VISION.md`, `docs/PRODUCT_PHILOSOPHY.md`
   - `docs/TARGET_USERS.md`, `docs/PRODUCT_SCOPE.md`, `docs/CORE_PRINCIPLES.md`
2. **Prior research folder state:** `research/README.md` (placeholder; no prior competitive findings).

## 2. Information sources used

| Tier | Examples | Use |
|------|----------|-----|
| Primary / official | Vendor pricing pages, product pages, help center, Adobe HelpX, Apple Support, Blackmagic Design, Midjourney Docs, Figma Help | Facts: pricing, named features, official positioning |
| Secondary / reputable trade | Industry blogs, vendor-comparison sites that cite vendor pages with dates | Cross-check pricing/features; note if secondary-only |
| Aggregate sentiment | G2 / Capterra / Trustpilot summaries reported by secondary analysts citing those sites | Sections 4–5 only; labeled as reported sentiment |
| Company / news | Product announcements, Adobe community posts, TidBITS, MacRumors | Feature launches and plan renames |

Tools: WebSearch and WebFetch against publicly reachable URLs. No login-walled scraping.

## 3. Evidence rules

1. **Fact** — attributable to official docs/pricing/product pages (or clearly dated secondary confirmation of the same).
2. **Reported user sentiment** — aggregate themes from review platforms or analyst summaries of those platforms; not treated as universal truth.
3. **Insufficient public evidence** — used when a claim cannot be verified from public sources.
4. **Opportunity note (Section 15)** — framed as implication relative to AAS foundation themes; explicitly not a feature commitment.

## 4. Process steps

1. Inspect AAS foundation docs for mission/scope language.
2. Enumerate required platforms + additional platforms with documentable public evidence.
3. Collect pricing, AI features, positioning, enterprise claims, and sentiment themes per platform.
4. Write one Markdown file per platform using the fixed 15-section headings.
5. Build comparison matrix, master source list, and sprint README.
6. Light-update `research/README.md` and minimal pointer in `roadmap/README.md`.
7. Verify every required platform file exists and contains all 15 section headings.

## 5. Bias and quality controls

- Prefer official pricing/help pages over marketing blogs when they conflict; note conflicts.
- Distinguish Standard vs Pro / credit-metered AI vs unlimited claims.
- Do not invent market-share percentages without a cited report.
- Do not invent AAS product features in Section 15.
- Date-stamp observation window; flag that prices/features change.

## 6. Out of scope for this sprint

- User interviews, private surveys, or proprietary datasets  
- Hands-on product testing inside paid accounts  
- Competitive teardown via reverse engineering  
- Product implementation of any kind  
