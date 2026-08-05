# EXPERIENCE-38 — Visual Consistency Rules

## Purpose

Prevent drift as many surfaces ship across Video / Audio / Design / Economy.

## Non-negotiables

1. **One accent** — Signal Ember for primary action globally.
2. **One spacing scale** — `adl.space.*` only.
3. **One type ladder** — no per-feature font sizes.
4. **One shell grid** — sidebars/inspectors/timelines per ADL-07.
5. **Matte surfaces** — no random glass.
6. **Radius discipline** — no pill navigation.
7. **Semantic colors** locked to roles.
8. **Density modes** honored; don’t mix Compact controls with Comfort padding randomly.

## Drift checks (review questions)

- Could this screen’s chrome be mistaken for another product? → Fail identity.
- Are there custom shadows/glows? → Fail elevation.
- Do buttons invent a fourth primary? → Fail components.
- Does marketplace use different nav metaphors than Studio? → Fail (allow content cards in browse, not shell reinvention).

## Exception process

Document exceptions in PR with: reason, expiry, owning surface, a11y impact. Unapproved exceptions are defects.

## Compliance checklist

- [ ] Tokens only
- [ ] Accent scarcity
- [ ] Exceptions documented
