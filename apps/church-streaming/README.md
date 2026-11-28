# Arjun Church Streaming OS

A local-first, bilingual (English/Telugu) operator console for small and growing churches. It coordinates OBS Studio and OpenLP while keeping upstream production tools responsible for their own supported features.

## Implemented capabilities

- React/Vite operator interface with English and Telugu labels.
- Authenticated OBS WebSocket 5.x connection, scene listing/switching, stream and recording status and controls.
- OpenLP 3 HTTP API v2 connection, optional login, service/live-item reads, service item selection, slide/item navigation and projection blank/show.
- Electron desktop shell with context isolation, sandboxing, Node integration disabled, exact-entrypoint navigation checks and a narrowly allow-listed OpenLP IPC bridge.
- Windows NSIS and macOS DMG packaging configuration; GitHub Actions builds on native Windows and macOS runners.
- Service readiness checklist and public YouTube and Facebook video embed preview.
- Local Worship Media Library: native file-picker import for audio, video, images, PDF and PowerPoint; app-managed local copies; SHA-256 checksums; duplicate-content detection; editable categories, tags, license and attribution metadata; safe removal. Files are hashed as streams rather than loaded fully into memory.\n- Local Worship Media Library: native file-picker import for audio, video, images, PDF and PowerPoint; app-managed local copies; SHA-256 checksums; duplicate-content detection; editable categories, tags, license and attribution metadata; safe removal. Files are hashed as streams rather than loaded fully into memory.
- OBS health monitor: polls `GetStats` every five seconds and reports FPS, CPU, dropped frames, render skips and threshold alerts. It is advisory only.
- Combined pre-live readiness now includes OpenLP API connection/service-item presence and real app-data volume free-space readings. Less than 5 GiB is a warning; less than 1 GiB is blocked. These thresholds are conservative local warnings, not guarantees that a recording will fit.
- Local SQLite persistence for schedules, execution history and crash-safe automation claims.
- Cross-platform system tray, close-to-tray behavior and explicit Quit.
- Opt-in OBS/OpenLP password persistence through Electron `safeStorage`; Linux insecure `basic_text` fallback is rejected.

## System preflight and diagnostics

- Local OS/architecture, CPU core count, RAM, app-data disk capacity, and network-interface presence are reported before service setup.
- A JSON diagnostics export is written only to a path chosen in the native save dialog.
- Reports intentionally omit IP addresses, MAC addresses, host name, credentials, stream keys, and media file names.
- Network interface detection is not an internet connectivity or upload-speed test. Confirm upload bandwidth and stream health with a private/unlisted rehearsal.
- OBS GetStats remains the source for live FPS, CPU, dropped-frame, render-skip and render-time monitoring. Alerts are advisory and never silently restart a stream.

## Worship media library\n\n- Media is copied into the desktop app user-data directory; the original source file is not modified.\n- Supported formats: MP3/WAV/M4A/AAC/FLAC/OGG, MP4/MOV/MKV/WEBM, PNG/JPG/JPEG/WEBP/GIF, PDF/PPT/PPTX.\n- Maximum single-file size is 2 GB. SHA-256 content hashes detect duplicates.\n- License and attribution are operator-entered metadata, not legal verification. Confirm permission before public playback or streaming.\n- The library is local to this device; it does not yet synchronize between Windows and macOS or upload media to a church website.\n\n## Worship media library

- Media is copied into the desktop app user-data directory; the original source file is not modified.
- Supported formats: MP3/WAV/M4A/AAC/FLAC/OGG, MP4/MOV/MKV/WEBM, PNG/JPG/JPEG/WEBP/GIF, PDF/PPT/PPTX.
- Maximum single-file size is 2 GB. SHA-256 content hashes detect duplicates.
- License and attribution are operator-entered metadata, not legal verification. Confirm permission before public playback or streaming.
- The library is local to this device; it does not yet synchronize between Windows and macOS or upload media to a church website.

## Main-process automation

The packaged desktop app now runs its scheduler in the Electron main process, not in the React renderer timer. It continues while the app is open in the system tray. Operators can pause/resume it with a persisted SQLite control; the pause survives app restarts. The operator panel reports armed/paused state, last scheduler check, last result, next due schedule and enabled schedule count. Every actual pause/resume state change is recorded in a bounded, timestamped SQLite audit history; repeated requests that do not change state do not create duplicate audit entries. Pausing prevents new claims but does not cancel an OBS action already in progress. Resuming does not arm a previously disarmed scheduler; OBS must be connected and the operator must explicitly arm it.

- Due schedules are claimed transactionally in SQLite before dispatch, preventing duplicate claims.
- Each claim moves through persisted `claimed`, `executing` and terminal states.
- If the app restarts while a claim is in progress, it becomes `needs-review`; the action is never replayed automatically because OBS may already have received it.
- The bilingual operator review queue shows the execution ID, original due time and uncertainty reason. Operators can acknowledge after checking OBS or create a new future schedule from the original action. The original claim remains in the audit trail.
- Rescheduling is restricted to unacknowledged `needs-review` claims, requires an explicit confirmation and a future date/time, and creates a new schedule ID; it never replays the old claim.
- A lost OBS connection disarms the scheduler.
- Live-stream start always restores the operator window and requires explicit human approval.
- A missing operator response or uncertain OBS result becomes `needs-review`, not an automatic retry.
- Explicitly quitting the desktop app stops the scheduler. This is not a cloud scheduler or a service that runs after Quit.
- Browser preview keeps its local-only preview scheduler; the main-process scheduler and encrypted credential vault require the packaged desktop app.

## Integration boundaries

- OBS performs capture, compositing, encoding and stream transport. Keep its WebSocket on localhost or a trusted private LAN.
- Aitum Multistream destination configuration remains in its official OBS dock. This app does not write stream keys or claim undocumented plugin control.
- Crater connects to OBS through its documented NDI/display workflows. Crater NDI availability is platform-dependent.
- Bible Song Pro remains in its supported OBS custom dock and Browser Source workflow; its browser context is separate from this app.
- The website section embeds public YouTube and Facebook video URLs for preview. Production publishing and real church-site acceptance still need testing.

## Security

- OBS/OpenLP passwords are held in memory for the active session unless the operator explicitly opts in to OS-backed secure storage.
- Electron `safeStorage` uses the operating-system credential facility (Windows DPAPI, macOS Keychain, Linux Secret Service/KWallet).
- OpenLP IPC allows only specific API routes and GET/POST methods, blocks redirects, applies a timeout and restricts hosts to localhost/private LAN.
- Scheduler IPC accepts only validated runtime state and bounded execution results from the trusted main application frame.
- Never expose OBS/OpenLP control ports to the public internet or put stream keys in browser storage.

## Development

Requirements: Node.js 22.12+ and npm.

From the repository root:

```bash
npm ci
npm --prefix apps/church-streaming install
npm run dev:church-streaming
```

Run the app inside Electron during development:

```bash
npm --prefix apps/church-streaming run dev:desktop
```

Production checks:

```bash
npm run typecheck:church-streaming
npm run build:church-streaming
```

Package on the matching native operating system:

```bash
npm --prefix apps/church-streaming run package:win
npm --prefix apps/church-streaming run package:mac
```

The Windows command must run on Windows; the macOS command must run on macOS. CI runs both on native GitHub-hosted runners and uploads installer artifacts. Unsigned builds are not code-signed/notarized. See [RELEASE_SIGNING.md](./RELEASE_SIGNING.md) for release signing.

## Release gate

A successful CI build proves compilation and packaging on the runner, not that the installed app works with a church's physical OBS/OpenLP installations, cameras, capture cards, audio mixer, internet or live destinations. Complete the hardware acceptance rehearsal in [SETUP_GUIDE.md](./SETUP_GUIDE.md) before calling the product production-ready.


## Church service planner

- Reusable editable run-of-show plans for Sunday worship, prayer meetings, youth services, special events and funeral services.
- Each cue stores its order, duration, responsible person, OBS scene reference and operator/slide notes.
- Timeline calculates cumulative start/end offsets and total service duration.
- Plans are stored in the desktop SQLite database; browser preview uses browser-local storage.
- Import/export uses a versioned JSON format; print view creates an operator rundown.
- Scene references are planning cues only. The planner does not silently switch OBS scenes or control OpenLP slides.
