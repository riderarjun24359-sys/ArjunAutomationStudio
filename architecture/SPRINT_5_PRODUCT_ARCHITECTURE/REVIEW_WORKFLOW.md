# Review Workflow

**Sprint:** 5 — Definition (10)  
**Date:** 2026-08-05

## Purpose

Define the OS-level review and approval workflow. Grounded in SOL-REV-01, SOL-REV-02, and adjacent gates (brand, a11y, commercial rounds)—not a Frame.io clone spec.

## Ideal review cycle (owned & timestamped)

From SOL-REV-01, composed into the OS:

1. **Bind** review request to exact version identity (depends on SOL-VER-01).  
2. **Name** decision owner(s) and due expectation.  
3. **Attach** feedback to the work unit (not free-floating chat as SSOT).  
4. **Resolve** decisions with timestamped outcomes.  
5. **Unblock** craft or route to next gate; record wait time for capacity honesty.  

## Multi-stakeholder routing

From SOL-REV-02:

- Parallel vs sequential decision routes by risk/brand need  
- Explicit decision rights (craft vs brand vs legal vs client)  
- Prevents “everyone commented, no one decided” (MT-P0-3, CA-P0-2, EN-P0-1)

## Adjacent gates (same Decision region, not separate tools)

| Gate | When | Solution affinity |
|------|------|-------------------|
| Brand compliance | Before publish/ship at scale | SOL-GOV-01 |
| Accessibility checks | Before/at delivery | SOL-A11Y-01 |
| Commercial round limit | Client revision loops | SOL-COM-01 |
| Pre-release security | Sensitive film/marketing shares | SOL-EXT-02 |

## Review states (conceptual)

`draft → requested → in review → changes requested → approved (contextual) → superseded`

Superseding always points at newer version truth—no ambiguous “final_FINAL.”

## Human vs background automation (conceptual)

| Human | Background automation (non-UI) |
|-------|--------------------------------|
| Judgment, taste, acceptance | Reminders, routing, wait metrics, attachment integrity checks |
| Escalation when stuck | Stale-review detection signals |
| Brand exceptions | Partial machine checks with human residual (**Assumption**, Sprint 4) |

AI assistance remains **internal to the workflow** (Sprint 4 rule)—e.g., summarizing comment clusters—not a public AI product claim.

## Success signals (directional)

Aligned with foundation clarity/governed change and Sprint 4 solution metrics themes:

- Decision owner always identifiable  
- Feedback attaches to version IDs  
- Wait time visible to capacity ops  
- Fewer thrash cycles without commercial acknowledgment  

## Anti-patterns rejected

- Email/Slack as system of approval record  
- Approval without version binding  
- Infinite unpaid rounds (must intersect Commercial Boundaries for client work)
