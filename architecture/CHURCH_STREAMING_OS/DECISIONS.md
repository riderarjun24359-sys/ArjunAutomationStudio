# Church Streaming OS — Architecture Decisions

## ADR-001: Separate app, shared repository

**Decision:** Add Church Streaming OS under `apps/church-streaming` while retaining the existing Studio app and shared TypeScript kernel in the same repository.

**Context:** Church service operators need a simple Sunday-production interface, while the existing Studio product targets creative workflows. A new repository would add operational overhead before the product has validated users.

**Consequences:**
- Church UI and church-specific workflows remain isolated.
- Shared kernel code can be reused through stable public APIs.
- Existing Studio modules are not moved, renamed, or deleted.
- CI and package boundaries must be checked before app implementation.

## ADR-002: OBS is the initial streaming engine

**Decision:** Integrate with a locally installed OBS Studio instance through OBS WebSocket rather than building a capture/encoding engine.

**Context:** The repository's media foundation is not evidence of working camera capture, audio capture, encoding, or platform streaming. Reimplementing these would make the small-church MVP expensive and unreliable.

**Consequences:**
- OBS remains responsible for capture, scenes, encoding, and stream transport.
- Church Streaming OS is an operator/control layer.
- Local connection and secret handling require security tests.
- The app must clearly report when OBS is unavailable.

## ADR-003: Operator-managed platform credentials

**Decision:** The MVP leaves YouTube/Facebook stream destination and stream-key configuration inside OBS.

**Context:** Platform credentials are highly sensitive, and the first product milestone does not require cloud credential management.

**Consequences:**
- No stream keys in app state, browser storage, logs, or repository.
- Destination setup is documented as a one-time operator task.
- Future OAuth or managed destinations require a separate security review.

## ADR-004: No third-party GPL source copied into MVP

**Decision:** Use external presentation and streaming tools as installed integrations; do not copy their source code into this repository.

**Context:** The repository root license was not present in the inspected root, and license compatibility has not been established.

**Consequences:**
- Maintain attribution and setup documentation for external tools.
- Perform a license review before bundling, redistributing, or modifying third-party code.
