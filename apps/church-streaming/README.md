# Arjun Church Streaming OS

A church-first live production workspace for small and growing churches. This app is a separate product surface in the Arjun Automation Studio repository and is intended to reuse stable shared foundations without coupling church workflows to the creative-studio UI.

## Product promise

Help a small church run a reliable, understandable Sunday livestream using equipment it already owns, with a low-cost path to YouTube, Facebook, and its own website.

## MVP boundary

The first MVP is a **control and operations layer**, not a replacement for OBS Studio and not a proprietary video encoder.

- Connect to a locally running OBS Studio instance through its authenticated WebSocket API.
- Show connection/health state and the active scene.
- Provide safe operator actions: connect, disconnect, switch an allow-listed scene, start/stop streaming, and start/stop recording.
- Keep YouTube and Facebook stream destinations as operator-managed OBS profiles initially. Do not automate credential entry or scrape platform pages.
- Provide a church service checklist, stream status, and a website embed guide.
- Work locally on one church production computer before introducing cloud accounts or multi-tenant hosting.

## Not in MVP

- Built-in camera/HDMI capture or video encoding.
- A replacement for OBS, OpenLP, or presentation software.
- Automatic multi-platform relay infrastructure.
- Cloud recording/transcoding, AI sermon editing, donations, attendance, member records, or church ERP.
- Storing raw stream keys in browser storage, logs, source code, or analytics.

## Equipment assumptions

Existing camera, mixer, computer, HDMI capture device (if required), HDMI/audio cables, and stable internet are supplied by the church. Hardware compatibility must be checked before recommending purchases. Mixer audio must be taken from a suitable line/aux/record output, never a speaker-amplifier output.

## Initial delivery sequence

1. Architecture and threat model.
2. OBS adapter contract and typed connection/status model.
3. Local operator dashboard with mock adapter and tests.
4. Real OBS WebSocket adapter, explicitly gated by local configuration.
5. Service checklist, scene presets, and website embed instructions.
6. Hardware and live-stream acceptance test at a real church.

## Honest capability labels

Every screen must distinguish **planned**, **mock/demo**, **connected**, and **verified live**. A successful UI action is not proof that a public stream is visible; public playback must be checked separately.

## Development

The repository currently uses a TypeScript kernel package and a React/Vite app at `apps/studio`. The Church app scaffold will follow the repository's established tooling only after its app-level TypeScript/Vite conventions are inspected. Do not add dependencies or claim a build passes until the actual command has been run.
