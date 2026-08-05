# Arjun Automation Studio

Arjun Automation Studio is an enterprise automation studio product designed to help organizations design, govern, and operate complex automation work with clarity, control, and confidence. It is conceived as a dedicated studio environment for building and managing automation at scale—distinct from task runners, RPA-only tools, or ad hoc scripting platforms.

## Repository Purpose

This repository currently holds the **product foundation** for Arjun Automation Studio. The focus of this phase is establishing shared product intent, principles, scope boundaries, and a clean directory structure. Application implementation, services, and user interfaces are intentionally deferred.

## Folder Map

| Path | Purpose |
|------|---------|
| `docs/` | Product mission, vision, philosophy, users, principles, metrics, and scope |
| `architecture/` | Future system and technical architecture materials |
| `design-system/` | Future design language and UI system assets |
| `research/` | Future discovery notes, interviews, and competitive research |
| `roadmap/` | Future phased planning and milestone definitions |
| `standards/` | Future engineering, documentation, and quality standards |
| `src/` | Studio Kernel source (Sprint 10); see `src/README.md` |
| `tests/` | Kernel unit, integration, and architecture verification |

## Intentionally Out of Scope (Foundation Phase)

The following are **not** part of this milestone:

- User interfaces or frontend applications
- Backend services, APIs, or integrations
- Authentication, authorization, or identity systems
- Databases, data models, or persistence layers
- AI/ML features or model integrations
- Feature implementations, dashboards, or prototypes
- Package installation or dependency management

## Documentation Organization

Product foundation documents live under `docs/` and should be read in roughly this order:

1. [MISSION.md](docs/MISSION.md) — why the product exists
2. [VISION.md](docs/VISION.md) — long-term direction
3. [PRODUCT_PHILOSOPHY.md](docs/PRODUCT_PHILOSOPHY.md) — beliefs that guide product decisions
4. [TARGET_USERS.md](docs/TARGET_USERS.md) — who we serve and their jobs-to-be-done
5. [CORE_PRINCIPLES.md](docs/CORE_PRINCIPLES.md) — non-negotiable product and engineering principles
6. [SUCCESS_METRICS.md](docs/SUCCESS_METRICS.md) — how we will measure progress
7. [PRODUCT_SCOPE.md](docs/PRODUCT_SCOPE.md) — conceptual in-scope themes and current boundaries

Structural folders elsewhere contain short README files describing their future role. Content for those areas will be added in later phases.

## Status

**Phase:** Studio Kernel implementation (Sprint 10)  
**Scope:** Product foundation docs + TypeScript Studio Kernel package under `src/kernel/`  
**Kernel notes:** [`architecture/SPRINT_10_STUDIO_KERNEL/`](architecture/SPRINT_10_STUDIO_KERNEL/)
