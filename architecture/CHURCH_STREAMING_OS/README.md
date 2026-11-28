# Church Streaming OS — Architecture

**Status:** Architecture foundation  
**Owner:** Arjun Automation  
**Repository:** `ArjunAutomationStudio`  
**Implementation policy:** additive changes on a feature branch; preserve existing Studio, media, audio, and video modules.

## Decision

Build Church Streaming OS as a separate application boundary inside the existing repository. Reuse shared kernel capabilities where the contracts are stable. Do not turn the existing Studio UI into a church-only UI, and do not duplicate or fork the entire kernel.

## Why

- Church operators need a focused, low-training interface; creative editing workflows are a different product.
- Shared event, configuration, health, workspace, and asset concepts may be useful, but the existing media engine is a foundation and must not be represented as a real capture/encoding engine.
- A separate app limits regressions in the existing Studio product and lets the church MVP ship independently.
- One repository avoids needless repository and CI overhead at this stage.

## Logical architecture

```text
ArjunAutomationStudio repository
├── shared TypeScript kernel and stable domain foundations
├── apps/
│   ├── studio/                 existing creative studio
│   └── church-streaming/       church operator app (new)
└── architecture/
    └── CHURCH_STREAMING_OS/

Church Streaming OS
├── Operator UI
├── Service checklist + church configuration
├── Streaming orchestration (application layer)
├── OBS adapter (local WebSocket integration)
├── Platform destination guidance (YouTube / Facebook)
└── Website embed + public status guidance

External runtime dependencies
├── OBS Studio: capture, scene composition, encoding, stream transport
├── Camera + capture device: video input
├── Audio mixer: audio source
└── YouTube / Facebook: public distribution
```

## Integration boundaries

### OBS

OBS is the initial production engine. The app talks to OBS through its WebSocket API (OBS WebSocket 5.x) using a local adapter. The adapter must:
- Require explicit local endpoint and password configuration.
- Never expose the OBS password to remote clients or logs.
- Validate connection state and OBS version/capabilities.
- Restrict scene switching to configured/known scene names.
- Confirm start/stop responses and then re-read stream/recording state.
- Surface errors without claiming the stream is live.
- Default to loopback/local network only; remote access requires a separately reviewed secure tunnel and must never expose an unauthenticated WebSocket port to the public internet.

### Platforms

YouTube and Facebook are destinations configured in OBS by the church operator for the MVP. Stream keys are secrets and must stay in OBS/platform secret settings. Do not persist, display, log, transmit to analytics, or commit stream keys in the app.

### Worship projection

Do not copy OpenLP or other GPL source into this repository as part of the first milestone. Initially support operator-controlled window/display capture from the presentation software the church already uses. Any future direct integration requires a license and protocol review.

### Shared kernel

Reuse only after inspecting concrete APIs and tests. Candidate concepts include event bus, typed configuration, health probes, workspace navigation, and asset metadata. Do not import a module merely because its name sounds relevant. Keep app-specific types under the Church Streaming boundary until a genuine shared abstraction is proven.

## MVP components

- `ChurchConfig`: church name, timezone, service schedule, brand assets references, operator preferences.
- `ObsConnectionConfig`: local endpoint reference, secret-provider reference (never the password itself), configured flag.
- `ObsConnectionStatus`: disconnected, connecting, connected, degraded, error.
- `LiveSessionStatus`: idle, preparing, starting, live, stopping, ended, error.
- `ServiceChecklist`: audio check, camera framing, slides, internet, OBS connection, destination selection, test playback.
- `SceneAllowlist`: scenes an operator is allowed to activate.
- `AuditEvent`: action, actor, timestamp, outcome, and safe diagnostic metadata; no secrets.

## Security and privacy

- No stream keys, OBS passwords, OAuth tokens, or private member information in logs, URLs, localStorage, source code, test snapshots, or telemetry.
- Keep the first release single-computer/local-first. No church member database is required.
- Require explicit operator confirmation before stopping an active stream or recording.
- Do not expose public endpoints for arbitrary OBS commands.
- Sanitize diagnostic output and use least privilege.
- Add a documented recovery path if the app disconnects while OBS continues streaming.

## Quality gates

- Unit tests for state transitions and input validation.
- Adapter contract tests using a fake OBS transport.
- Integration tests against a local OBS test instance before release.
- Manual acceptance: camera visible, mixer audio clean, correct scene, YouTube private/unlisted test stream visible, Facebook destination verified where available, website embed playback checked on mobile.
- A green build is not equivalent to a verified live stream.

## Licensing

The repository has no root LICENSE file in the inspected root. Before distributing binaries or bundling third-party software, establish the repository's license and perform dependency/license review. OBS, OpenLP, and any other external tools remain separately installed products in the MVP; do not copy their source into this codebase without explicit license review.
