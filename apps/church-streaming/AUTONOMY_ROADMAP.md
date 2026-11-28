# Church Streaming OS — Product Expansion Plan

This roadmap distinguishes implemented behavior from planned work. A roadmap item is not evidence of a working integration.

## Implemented

- OBS WebSocket 5.x authentication, scene switching, stream/record controls and live state events.
- OpenLP API v2 service/live-slide control through a restricted Electron IPC bridge.
- English/Telugu operator interface and Windows/macOS desktop packaging.
- Local SQLite schedule persistence and bounded execution history.
- Main-process scheduler in Electron, resident while the desktop app remains running in the tray.
- Transactional due-schedule claims with unique schedule execution IDs; claims are persisted before any OBS side effect.
- Execution state tracking: `claimed`, `executing`, `succeeded`, `skipped`, `failed`, and `needs-review`.
- Startup recovery changes interrupted `claimed`/`executing` work to `needs-review`; it never blindly replays an OBS action after a crash.
- Scheduler disarms when OBS disconnects. Live start restores the operator window and always requires explicit approval.
- Operator pause/resume is persisted in SQLite and survives application restarts; resume does not implicitly arm a disarmed scheduler.
- Operator-visible scheduler health includes armed/paused state, last check timestamp/result, next due schedule and enabled schedule count.
- Pause/resume transitions are timestamped in a local SQLite audit history; pause blocks new claims but does not cancel an action already dispatched to OBS.
- Timed-out or uncertain OBS actions are held for operator review, not automatically retried.
- Bilingual operator review queue shows execution IDs, original due time and uncertainty reason.
- Review items can be acknowledged after a manual OBS check or safely rescheduled as a new future schedule with a new ID; the original claim remains immutable in the audit trail.
- Cross-platform system tray with close-to-tray, restore/focus, explicit Quit and macOS Dock reactivation.
- OS-encrypted credential vault for opt-in OBS/OpenLP passwords.
- OBS health sampling and advisory health scoring.
- Live per-input OBS audio peak meters with hot/clipping-risk thresholds; advisory only.
- OBS stream reconnect-state polling and average output bitrate estimate.
- Advisory stream watchdog for reconnecting, output congestion and skipped-frame ratios; no automatic restart.
- Privacy-safe local system preflight: OS/architecture, CPU cores, RAM, app-data disk capacity and network-interface presence.
- Native JSON diagnostics export that omits IP/MAC addresses, host name, credentials, stream keys and media file names.
- Local media library: import/copy supported audio, video, image, PDF and PowerPoint files; staged SHA-256 hashing, duplicate detection, categories, tags, license/attribution metadata, update and remove.
- Public YouTube/Facebook video embed preview.
- Bilingual service planner with reusable editable worship, prayer, youth, special-event and funeral run-of-show outlines.
- SQLite-persisted service plans with cue ordering, durations, responsible person, OBS scene references and operator notes.
- Cumulative timeline, versioned JSON import/export and print-ready operator rundown.
- Service planner scene references are cues only; they do not trigger OBS/OpenLP actions.

## Current automation lifecycle

1. Operator connects OBS and explicitly arms automation.
2. Renderer reports live OBS connection/stream/recording state to the trusted Electron main process.
3. Main-process scheduler checks due schedules while the app is running.
4. SQLite claims due schedules in an immediate transaction before dispatch, preventing a second scheduler tick from claiming the same item.
5. The trusted renderer receives a narrowly scoped action request and executes it through the existing authenticated OBS WebSocket client.
6. A scheduled live start first restores the operator window and asks for explicit approval.
7. The renderer reports a bounded result. Success, skip or uncertain outcome is persisted against the claim.
8. On restart, any interrupted claim is marked `needs-review`. The operator must verify OBS state, then acknowledge the item or explicitly create a new future schedule. The old claim is never replayed.

The scheduler does not run after the user explicitly quits the app. It is local to the device, not cloud-hosted. Real hardware and full-service acceptance are still required.

## Next implementation stages

### 1. Operator review and service control
- [x] Dedicated bilingual review queue with acknowledge and safe reschedule actions.
- [x] Execution IDs, original due time and restart/timeout reasons.
- [x] Explicit global scheduler pause/resume persisted in SQLite; per-schedule enable/disable remains available through each schedule.
- [x] Operator-visible scheduler health indicator, last tick timestamp/result, next due time and pending schedule count.
- [x] Timestamped SQLite audit history for scheduler pause/resume changes.
- [ ] Bulk clear controls with a confirmation and audit record.

### 2. Church service templates and run-of-show
- [x] Editable starter plans for Sunday worship, prayer meetings, youth services, special events and funerals.
- [x] Timeline editor with durations, owners, cue types, OBS scene references and operator notes.
- [x] SQLite persistence, versioned JSON import/export and printable operator rundown.
- [ ] Conference-specific template and media/slide asset linking.
- [ ] Pre-service countdown, approved timed scene cues, lower-third cues and end-of-service wrap-up.
- [ ] Recurring schedules, time-zone-aware scheduling and calendar import/export.

### 3. Media and worship library
- [x] Local media library for songs, videos, images and Bible slides (local import and app-managed copies).
- [x] Tags, licensing/attribution fields, SHA-256 checksums and duplicate detection.
- [ ] Media preview/playback, cross-device sync and service cue linking.
- [ ] Offline availability checks, backup/restore and media validation.
- OpenLP service import/export and slide cue linking.
- Asset preflight for missing files, unsupported codecs, aspect ratio and media duration.
- Lower thirds, speaker names, scripture overlays and announcement graphics.

### 4. Stream watchdog and preflight
- [x] Basic local system preflight for OS, CPU, RAM, app-data disk capacity and network interface presence.
- [x] Privacy-safe local diagnostics JSON export.
- [x] Stream health watchdog for dropped frames, bitrate, FPS, encoder overload and reconnect state.
- Bounded recovery playbooks, operator alerts and safe fallback scenes.
- [x] Live OBS audio peak meter monitoring with advisory clipping thresholds.
- [x] OBS reconnect-state visibility and average output bitrate estimate.
- [x] Advisory watchdog alerts for reconnect, congestion and output frame skips.
- [x] Preflight checks for OBS connectivity, scene collection, current program scene, audio meter events and output reconnect state.
- [x] OpenLP connectivity/service presence in combined preflight.
- [x] Disk-space warning thresholds: warning below 5 GiB and blocked below 1 GiB; unknown capacity is a warning.
- [ ] Measured network upload test (must use a real upload measurement, not interface presence).
- Hardware inventory and compatibility profiles for cameras, capture cards, mixers and screens.
- [ ] Combined OBS/OpenLP/system diagnostics bundle with secrets redacted.

### 5. AI assistance (human-approved)
- Draft run-of-show from a supplied service outline.
- Suggest scene/slide cues from approved schedules and scripture references.
- Generate announcement/lower-third drafts and Telugu/English translations.
- Summarize service logs and identify recurring technical failures.
- AI never chooses theology, publishes public content, changes stream destinations or starts a live stream without explicit operator approval.

### 6. Reliability and release
- Crash recovery, optional auto-launch and watchdog behavior with transparent user controls.
- Signed updates, rollback, migration-safe local database and backup/restore.
- Role-based operator permissions and audit log before any multi-user/network control.
- Accessibility, keyboard-first operation, large-screen operator mode and complete Telugu localization.
- Hardware-in-the-loop tests and a complete rehearsal on actual church equipment.

## Integration boundaries

- Aitum Multistream remains in its official OBS dock; do not assume undocumented plugin APIs.
- Crater NDI/display workflows remain dependent on Crater's supported platform features.
- Bible Song Pro remains in its supported OBS dock/Browser Source workflow.
- YouTube/Facebook embeds are playback previews, not platform OAuth or stream-key management.
- Unsupported integrations must be shown as unavailable, never simulated.

## Non-negotiable safety rules

- No unattended live start: always require a human confirmation.
- Never store stream keys or passwords in plain text or browser localStorage.
- Never expose OBS/OpenLP control endpoints to the public internet.
- Never claim camera/mixer/plugin support without model/version-specific verification.
- When OBS connectivity is lost, disarm execution and require operator recovery.
- Keep a manual OBS/OpenLP fallback available throughout a service.
- A timed-out action is an uncertain outcome, not permission to retry.
