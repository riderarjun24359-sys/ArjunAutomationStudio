# Integration capability matrix

This product coordinates trusted church-production tools; it does not reimplement or silently bundle their full codebases.

| Tool | Current integration | Operator capability | Boundary / acceptance status |
|---|---|---|---|
| OBS Studio | OBS WebSocket 5.x client | Authenticated connect, connection state, scene list/switch, stream and recording state/control | Implemented; requires real OBS validation on Windows and macOS |
| Aitum Multistream | Official OBS plugin dock | Setup workflow for YouTube + Facebook outputs | Destination management stays in Aitum; no undocumented plugin API or stream-key storage |
| OpenLP | OpenLP 3 HTTP API v2 + Electron IPC bridge | System check/login, service list, live items, service item selection, slide/item navigation, projection blank/show | Implemented; requires validation against the church's installed OpenLP version |
| Crater | NDI output to OBS; cast-to-browser view | Documented setup path for projection and stage displays | No direct dashboard control; NDI availability is platform-dependent |
| Bible Song Pro | OBS custom browser dock + Browser Source | Documented setup path for scripture/lyrics overlay | No cross-context BroadcastChannel bridge; upstream panel remains controller |
| Church website | Public YouTube embed preview | Preview a public YouTube video/live URL | No website publishing workflow or Facebook embed controller |

## OBS WebSocket safety model

- OBS WebSocket 5.x uses Hello → Identify → Identified before requests.
- Authentication uses the server challenge/salt SHA-256 procedure.
- Password is held in memory for the active connection only; never persist it.
- The browser adapter blocks non-private/public hosts. Use a local app on the same computer or church LAN.
- Never expose OBS WebSocket directly to the public internet.
- Stream/record stop actions require an explicit confirmation in the UI.
- UI status is based on OBS responses/events, not assumed from button clicks.

## Aitum Multistream notes

Aitum is an OBS plugin, not a cloud relay. Each output consumes local machine resources and additional upload bandwidth. Configure destination-specific encoders/audio tracks inside its own OBS dock. Arjun OS must not promise that one upstream stream automatically reaches all destinations.

## Crater notes

Crater can output projection to OBS/vMix/NDI receivers over the local network. Current documentation says NDI output is Windows-only and requires the NDI runtime. Its cast-to-TV browser feature is view-only, unauthenticated on the LAN, and intended for a trusted private network.

## OpenLP notes

OpenLP's Remote Interface must be enabled. The desktop app uses a narrowly allow-listed native request bridge for the API v2 operations used by the controller. Confirm the installed OpenLP version and test each controller action before live service use.

## Bible Song Pro notes

Bible Song Pro uses an OBS custom browser dock for the control panel and an OBS Browser Source for the display, synchronized by BroadcastChannel. This means the two pages must run in the same compatible browser context. A remote web dashboard cannot assume it can directly access that BroadcastChannel; use the upstream panel/dock workflow unless an explicit supported bridge is developed.

## Website player

The app embeds public YouTube video/live URLs using the privacy-enhanced YouTube player domain. Facebook playback and website publishing remain separate manual workflows. Never embed private dashboard pages or expose stream keys.

## License gate

Before bundling or redistributing any upstream tool/source, verify the exact release license, notices, dependencies, and obligations. Current product integration should launch/coordinate separately installed tools and preserve upstream attribution.
