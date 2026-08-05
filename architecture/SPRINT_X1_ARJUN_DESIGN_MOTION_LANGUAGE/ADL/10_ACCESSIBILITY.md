# ADL-10 — Accessibility Standards (Visual & Sensory Foundations)

## Purpose

Visual foundations that make inclusive use non-optional. Behavioral a11y continues in EXPERIENCE-36.

## Contrast

| Element | Minimum |
|---------|---------|
| Body / UI text | 4.5:1 |
| Large text (≥18px or ≥14px bold) | 3:1 |
| Icons that convey meaning | 3:1 |
| Input borders / focus-adjacent affordances | 3:1 |
| Focus ring vs adjacent background | 3:1 |

Forge HC theme targets text ≥ **7:1** where feasible.

## Focus visibility

- Focus ring: **2px** Precision Cyan (`adl.role.focus`) outside control; **offset 2px**.
- Primary Ember buttons: cyan outer + 1px ember inner for brand retention without losing visibility.
- Never `outline: none` without a visible replacement.
- Keyboard focus must be visible on canvas tools (marching outline or ring on tool button).

## Color independence

- State never communicated by color alone—pair with icon, label, pattern, or shape.
- Timeline clip selection: border + optional hatch/handle, not fill-only.
- Error fields: coral border + message text + icon.

## Motion & vestibular

- Honor reduced motion (see AML-11 / EXP-36): replace large moves with cross-fade ≤ 80ms or instant.
- No continuous parallax on chrome.
- Blink rate for carets/playheads must be user-controllable or ≤ WCAG flashing thresholds.

## Target size

| Density | Minimum target |
|---------|----------------|
| Compact | 24px with ≥4px spacing OR 28px control height |
| Comfort | 32px |
| Companion touch | 44px |

## Typography a11y

- Do not rely on all-caps for long strings.
- Line length limits per ADL-01.
- Zoom: UI must remain usable at **200%** OS text scaling for non-canvas chrome.

## Compliance checklist

- [ ] Contrast matrix Night/Day/HC
- [ ] Visible focus on all interactive chrome
- [ ] No color-only state
- [ ] Reduced-motion path defined
