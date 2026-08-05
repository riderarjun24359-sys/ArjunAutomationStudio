# Release Notes — 0.4.0 Unified Creative Project

## Highlights

- Single project context hosting Video, Audio, and Design workspaces
- Shared asset browser, references, cross-workspace links, dependencies, usage tracking
- Project dashboard with milestones, deliverables, shared timeline/calendar, health
- Global task board, review pipeline, approval center, version & archive managers
- Unified export center with multi-format queue and delivery packages
- Project insights: activity, resource usage, timeline progress, completion analytics

## Upgrade notes

- New entry: `createUnifiedCreativeProject()` from `@arjun-automation-studio/kernel`
- Feature flag: `unified-creative-project.release.0.4`
- Prior Release 0.1–0.3 workspaces remain intact and are composed under the unified project

## Known beta limits

- Headless only (no visual project dashboard UI)
- Export/delivery packages are logical manifests + queue jobs
- Collaboration remains foundation-level (no realtime multi-user edit sync)
