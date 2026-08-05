# Release Notes — Professional Video Workspace 0.1.0 (Beta)

**Release:** 0.1.0  
**Codename:** Professional Video Workspace Beta  
**Package:** `src/video-editing/`  
**Feature flag:** `video-editing.release.0.1`

## Highlights

- **Large timeline performance** — indexed binary-search viewport queries and windowed pages; `placeMany` for bulk clip creation without per-clip undo snapshot cost.
- **10k+ clip path validated** — create/index/query benchmarks exercise a full 10,000-clip timeline within CI thresholds.
- **Smart media cache** — LRU eviction, byte caps, proxy-preferring media resolution integrated with V2 proxy workflow + background cache.
- **Background asset loading** — async loader warms bin/media metadata into the smart cache.
- **Autosave hardening** — dirty debounce, failure retry, dual-slot corruption-safe payloads, revision ring buffer.
- **Session restore validation** — schema/version envelopes with reject/repair; recovery hydrate skips corrupt rows.
- **Edit error boundaries** — structured op failures restore last good timeline snapshot.
- **Keyboard & a11y polish** — conflict detection, defaults documentation, custom shortcut validation; announcement coverage + high-contrast/focus helpers.
- **UX consistency checks** — command/panel/service/event naming review module + tests.
- **Cross-platform helpers** — path, time, and shortcut normalization for win32/posix assumptions.
- **Logging, diagnostics, crash hooks** — structured logger, workspace diagnostic reports (Media Diagnostics patterns), pluggable in-process crash reporter (no external SaaS).
- **Beta feedback framework** — in-app feedback store with categories, severity, and context snapshots.

## Release criteria

| Criterion | Evidence |
|-----------|----------|
| Stable for long editing sessions | Memory pressure + soft limits; cache eviction; undo/recovery caps |
| Reliable project recovery | Autosave safe payloads; recovery checkpoints; session restore validation |
| Consistent UX | UX consistency review + keyboard/a11y polish |
| Performance validated | 10k clip + memory + V2 perf benchmarks |
| Documentation updated | This folder + `src/README.md`, `architecture/README.md`, `roadmap/README.md` |
| Release notes prepared | This file |

## Known beta limits

- Headless TypeScript engine only — no React timeline UI chrome.
- Waveforms/meters/proxies remain logical stubs (no real decode/DSP/ffmpeg).
- Crash reporter is in-process only (no Sentry/Bugsnag/etc.).
- Feedback store is local/in-memory (no external intake service).
- Collaboration remains read-only; no multi-user live edit sync.
- Out of scope: Advanced VFX, Motion Graphics, AI Editing, Marketplace, Publishing, Cloud Rendering, Advanced Color Grading.

## Upgrade notes

- `VIDEO_EDITING_VERSION` is now `0.1.0` (product beta versioning).
- Opening a session requires `video-editing.release.0.1` enabled (default on).
- New commands: `video-editing.submit-feedback`, `video-editing.run-diagnostics`.
- Prefer `clips.placeMany` and `optimizer.queryWindow` for large projects.
