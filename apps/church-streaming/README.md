# Arjun Church Streaming OS

A local-first, bilingual (English/Telugu) operator console for small and growing churches. It coordinates OBS Studio and OpenLP while keeping upstream production tools responsible for their own supported features.

## Implemented in this branch

- React/Vite operator interface with English and Telugu labels.
- Authenticated OBS WebSocket 5.x connection, scene listing/switching, stream and recording status and controls.
- OpenLP 3 HTTP API v2 connection, optional login, service/live-item reads, service item selection, slide/item navigation and projection blank/show.
- Electron desktop shell with context isolation, sandboxing, Node integration disabled, exact-entrypoint navigation checks and a narrowly allow-listed OpenLP IPC bridge.
- Windows NSIS and macOS DMG packaging configuration; GitHub Actions builds on native Windows and macOS runners.
- Service readiness checklist and public YouTube and Facebook video embed preview.
- Live OBS health monitor: polls `GetStats` every five seconds and reports FPS, CPU, output dropped frames, render skips and threshold alerts; advisory only, no silent encoder changes or stream restarts.\n- Local SQLite persistence in the Electron main process for schedules and the last 100 execution records, with schema migration tracking and strict action validation. Browser preview retains localStorage fallback.\n- Local autonomous OBS service runner: scheduled scene changes and recording/stream controls, local schedule persistence, explicit arm/disarm, serialized execution, safety checks, execution history and mandatory operator approval for scheduled live starts.

## Autonomous operation\n\nThe local scheduler runs only while the desktop app is open and OBS is connected. Schedules are stored on this device. It is not a cloud scheduler or a background daemon. Live-stream start always prompts the operator for approval. Disarming or losing the OBS connection prevents scheduled actions. See [AUTONOMY_ROADMAP.md](./AUTONOMY_ROADMAP.md) for the implemented boundary and planned platform expansion.\n\n## Integration boundaries

- OBS performs capture, compositing, encoding and stream transport. Keep its WebSocket on localhost or a trusted private LAN.
- Aitum Multistream destination configuration remains in its official OBS dock. This app does not write stream keys or claim undocumented plugin control.
- Crater connects to OBS through its documented NDI/display workflows. Crater NDI availability is platform-dependent.
- Bible Song Pro remains in its supported OBS custom dock and Browser Source workflow; its BroadcastChannel is not shared with this app's separate browser context.
- The website section embeds public YouTube and Facebook video URLs for preview. Audience-restricted/private videos may not embed; production publishing and mobile acceptance still need a real church-site test.

## Security

- OBS and OpenLP credentials are held in memory for the active session and are not saved to browser storage.
- OpenLP's Electron bridge allows only specific API routes and GET/POST methods, blocks redirects, applies a timeout and restricts hosts to localhost/private LAN.
- Never expose OBS/OpenLP control ports to the public internet or place stream keys in this app.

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

The Windows command must run on Windows; the macOS command must run on macOS. CI runs both on native GitHub-hosted runners and uploads installer artifacts. Unsigned builds are not code-signed/notarized. For signed Windows installers and signed/notarized macOS DMGs, configure the GitHub Actions secrets and run the manual workflow described in [RELEASE_SIGNING.md](./RELEASE_SIGNING.md).

## Release gate

A successful CI build proves compilation and packaging on the runner, not that the installed app works with a church's physical OBS/OpenLP installations, cameras, capture cards, audio mixer, internet or live destinations. Complete the hardware acceptance rehearsal in SETUP_GUIDE.md before calling the product production-ready.


## Desktop background and credential security
- Closing the main window hides the app to its Windows/macOS system tray. Use the tray menu to reopen the operator console or explicitly quit the app.
- The tray remains resident only while the desktop process is running; quitting the app stops local UI-driven automation.
- OBS and OpenLP passwords can be remembered only after the operator opts in. Desktop builds encrypt these values with Electron `safeStorage` backed by the OS credential facility (Windows DPAPI, macOS Keychain, Linux Secret Service/KWallet). Linux `basic_text` fallback is rejected.
- Credential IPC is restricted to the trusted main application frame and a fixed allowlist of secret names. Browser preview does not persist credentials.
