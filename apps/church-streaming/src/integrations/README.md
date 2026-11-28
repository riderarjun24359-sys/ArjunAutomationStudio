# Integration capability matrix

This product coordinates trusted church-production tools; it does not reimplement or silently bundle their full codebases.

| Tool | Integration path | Planned capabilities | Important boundary |
|---|---|---|---|
| OBS Studio | OBS WebSocket 5.x | Connection health, scene list/switch, stream and recording state/control, safe diagnostics | Local/private network only; OBS does capture, encoding and transport |
| Aitum Multistream | OBS plugin workflow | Guided setup, destination checklist, operator documentation and output verification | Aitum owns its output configuration; no unsupported plugin API is assumed |
| OpenLP | OpenLP 3 HTTP API v2 | Connect/system check, authenticated session, service list, live slides, service item selection, slide/item navigation, projection blank/show | Requires OpenLP 3 API v2, Remote Interface enabled, and same trusted LAN; browser CORS/native bridge still needs end-to-end validation |
| Crater | NDI output to OBS; cast-to-browser view | Guide NDI discovery, projection source setup and browser cast display | Crater NDI is documented as Windows-only; phone remote control is not currently available |
| Bible Song Pro | OBS custom browser dock + Browser Source | Setup wizard, display URL/dock guidance, operator quick links and scene verification | Keep upstream files and license intact; its BroadcastChannel workflow runs in the OBS browser context |
| Church website | Public player/embed page | YouTube embed, responsive player, service schedule, fallback message | Public playback URL only; never expose stream keys |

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

OpenLP includes a Web Remote for remote service control. Before implementing actions, verify the actual installed version, remote settings, authentication, and endpoint contract. Do not guess API routes or send commands to an arbitrary URL.

## Bible Song Pro notes

Bible Song Pro uses an OBS custom browser dock for the control panel and an OBS Browser Source for the display, synchronized by BroadcastChannel. This means the two pages must run in the same compatible browser context. A remote web dashboard cannot assume it can directly access that BroadcastChannel; use the upstream panel/dock workflow unless an explicit supported bridge is developed.

## Website player

Use the official YouTube live video/channel embed or another platform-provided public player. Facebook playback is linked/opened through its public live video page unless an officially supported embed URL is configured. Do not embed private dashboard pages or stream keys.

## License gate

Before bundling or redistributing any upstream tool/source, verify the exact release license, notices, dependencies, and obligations. Current product integration should launch/coordinate separately installed tools and preserve upstream attribution.
