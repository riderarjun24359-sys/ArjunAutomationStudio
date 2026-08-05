# EXPERIENCE-32 — Loading States

## Purpose

Behavioral companion to AML-19—when and what to show.

## Decision tree

1. <150ms → none  
2. Local action → control-level spinner  
3. Region hydrate → skeleton matching final layout  
4. Known progress → determinate bar + verb status  
5. Background → status bar only  
6. Fatal boot → blocking branded boot (rare)

## Skeleton rules

- Match final panel structure (title + rows), not generic gray cards.
- Large timelines: static placeholders, **no** shimmer.
- Preserve layout dimensions to avoid jump (CLS ≈ 0 for chrome).

## Copy

Use verbs: “Generating proxies…”, “Restoring session…”. Avoid “Please wait” alone.

## Compliance checklist

- [ ] Thresholds applied
- [ ] Skeleton fidelity
- [ ] Cancel when >5s cancelable
