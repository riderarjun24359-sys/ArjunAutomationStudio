# Program B — Professional Editing

Headless engines remain source of truth. UI hooks consume them via adapters.

## Video (`src/video-editing/pro/`)

| Module | Capability |
|--------|------------|
| `color-workflow` | Grade nodes, wheels, LUTs, shot match |
| `scopes` | Waveform / vectorscope / histogram / RGB parade samples |
| `multicam` | Angle groups, sync offsets, cut decisions |
| `keyframe-editor` | Property curves + easing sample |
| `motion-tracking` | Point tracks + interpolate |
| `stabilization` | Stabilize jobs with crop estimate |
| `subtitle-workflow` | Cues + SRT/VTT export |
| `batch-rendering` | Queue / progress / cancel |

## Audio (`src/audio-editing/pro/` + existing recording)

| Module | Capability |
|--------|------------|
| `recording-engine` (existing) | Recording sessions |
| `advanced-mixer` | Inserts, sends, buses |
| `automation-curves` | Multi-param envelopes |
| `audio-restoration` | Denoise / declick / dehum jobs |
| `professional-mastering` | LUFS target + limiter model |

## Design (`src/design-editing/pro/` + existing)

| Module | Capability |
|--------|------------|
| `component-library` / `smart-guides` (existing) | Components + guides |
| `advanced-vector` | Boolean ops + simplify |
| `design-tokens` | Typed token sets |
| `responsive-layouts` | Breakpoints + constraints |

## Remaining backlog (post-RC)

- GPU/realtime preview, hardware scopes, optical flow trackers
- Offline render farm adapters
- Full TTML authoring UI
- Native audio device I/O beyond headless recording model
