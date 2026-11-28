# Church Streaming OS — Product Expansion Plan

This document separates working capabilities from planned modules. A roadmap entry is not a claim that an integration is already implemented.

## Implemented in the current branch
- OBS WebSocket 5.x authentication, scene switching, stream/record controls and live state events.
- OpenLP API v2 service/live-slide control through a restricted Electron IPC bridge.
- English/Telugu operator interface and Windows/macOS desktop packaging.
- Local guarded automation scheduler for OBS scene changes and stream/record start/stop.
- Schedule persistence on the local device, explicit arm/disarm, execution history, duplicate-run protection, serialized actions, connection checks and operator approval before any scheduled live start.
- Public YouTube/Facebook player URL preview embeds.

## Implemented local persistence\n- Electron main process opens a SQLite database under the operating system's app user-data directory.\n- Versioned migration table, scheduled automation records, due-time index, and bounded execution history.\n- Narrow preload IPC operations with sender-frame validation; action types, identifiers, titles, scene names, and live-start approval are validated before persistence.\n- Browser-only preview retains a localStorage fallback; packaged desktop mode uses SQLite.\n- This is local persistence, not cloud sync or a background scheduler.\n\n## Implemented monitoring\n- OBS `GetStats` polling every five seconds while connected.\n- Local health scoring for active FPS, CPU usage, output dropped-frame ratio, render skipped-frame ratio and average render time.\n- Advisory warning/critical panel; no automatic encoder changes or unattended stream restart.\n\n## Autonomous operation roadmap

### Service planning and run-of-show
- Reusable service templates: Sunday worship, prayer, youth, special events, funeral and conference.
- Timeline editor with durations, owners, cues, media and slide references.
- Import/export service plans (JSON/CSV) and printable operator rundown.
- Pre-service countdown, timed scene cues, lower-third cues and end-of-service wrap-up.
- Recurring weekly schedules, time-zone-aware scheduling and calendar import/export.

### Production automation
- Rule engine: event/time/connection triggers with conditions, cooldowns and idempotency.
- OBS scene collections and profile-aware workflows, transition selection and source visibility.
- Safe recording policy: auto-record on service start, disk-space threshold, duration cap and post-service stop.
- Audio monitoring and mute/duck workflows where supported by the installed OBS/plugin interfaces.
- Stream health watchdog: dropped frames, bitrate, FPS, encoder overload and reconnect state.
- Recovery playbooks with bounded retries, operator alerts and safe fallback scenes.
- Multi-destination status visibility through documented Aitum interfaces only; never scrape private plugin internals.

### Media and worship operations
- Media library with tags, licensing/attribution fields, checksums and offline availability.
- Song/lyrics and Bible reference planning, OpenLP service import/export and slide cue linking.
- Lower thirds, speaker names, scripture overlays and announcement graphics.
- Asset preflight: missing files, unsupported codecs, aspect ratio and media duration.
- Stage display and confidence monitor layouts where upstream tools expose supported interfaces.

### AI assistance (human-approved)
- Draft run-of-show from a supplied service outline.
- Suggest scene/slide cues from the approved schedule and scripture references.
- Generate announcement/lower-third drafts and Telugu/English translations.
- Summarize service logs and identify recurring technical failures.
- AI never chooses theology, publishes public content, changes stream destinations or starts a live stream without explicit operator approval.

### Operations and reliability
- Hardware inventory and compatibility profiles for cameras, capture cards, mixers and screens.
- Preflight checks for OBS/OpenLP connectivity, scene/source presence, disk space, audio peaks and network upload.
- Local diagnostics bundle with secrets redacted.
- Crash recovery, auto-launch option, background tray mode and watchdog service.
- Signed updates, rollback, migration-safe local database and backup/restore.
- Role-based operator permissions and audit log before any multi-user/network control.
- Accessibility, keyboard-first operation, large-screen operator mode and complete Telugu localization.

### Church website and distribution
- Responsive embed player and service landing page.
- Scheduled public event metadata and fallback links.
- Optional church-site plugin/API with short-lived, scoped credentials.
- Platform integrations only through official supported APIs and documented embed workflows.

## Required architecture before advanced autonomy
- Local SQLite database with versioned migrations; secrets stored in OS keychain/credential vault.
- Background scheduler in Electron main process with explicit lifecycle and crash recovery.
- Typed event bus and capability registry for OBS/OpenLP/upstream integrations.
- Permission model: read-only, operator, administrator; explicit approval for destructive/live actions.
- Observability: structured logs, health states, metrics and redacted support export.
- Plugin adapter contracts with version/capability detection; unsupported features shown as unavailable, not simulated.
- Unit, integration, cross-platform packaging, hardware-in-the-loop and full-service rehearsal test layers.

## Non-negotiable safety rules
- No unattended live start: always require a human confirmation.
- Never store stream keys or platform passwords in plain text/localStorage.
- Never expose OBS/OpenLP control endpoints to the public internet.
- Never claim camera/mixer/plugin support without model/version-specific verification.
- When automation loses OBS connectivity, disarm execution and require operator recovery.
- Keep a manual OBS/OpenLP fallback available throughout a service.


## Recently implemented desktop foundations
- Cross-platform system tray with close-to-tray, restore/focus, explicit Quit, and macOS Dock reactivation.
- OS-encrypted credential vault for OBS/OpenLP passwords and reserved YouTube/Facebook stream-key slots. UI password persistence is opt-in; Linux insecure `basic_text` backend is blocked.
- Still pending: main-process scheduler with crash-safe execution claims, hardware/real-service acceptance, signed updates, and recovery tests.
