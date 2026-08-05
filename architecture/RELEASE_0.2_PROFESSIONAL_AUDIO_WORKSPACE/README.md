# Release 0.2 — Professional Audio Workspace

Headless TypeScript **Professional Audio Workspace** for Arjun Automation Studio.

## Status

Complete (implementation). Package: [`src/audio-editing/`](../../src/audio-editing/) — **new workspace kind** that reuses Studio Kernel, Workspace Framework, Project & Asset Foundation, Media Engine, and Collaboration patterns. Does **not** fork or break Release 0.1 video workspace.

## Objective

Ship a production-grade Audio Workspace with timeline, multi-track, recording (logical), editing, mixing, effects stubs, meters, and workflow (version history, undo/redo, autosave, recovery, export presets).

## Version & flags

| Item | Value |
|------|-------|
| `AUDIO_EDITING_VERSION` | `0.2.0` |
| Release flag | `audio-editing.release.0.2` (default on) |
| Workspace kind | `audio-editing` |
| Composition root | `createAudioWorkspace` |

## Modules

| Area | Path | Notes |
|------|------|-------|
| Workspace | `audio-editing-workspace.ts` | Composition root, panels, commands, health |
| Audio Timeline | `audio-timeline/` | Session over media-engine timeline model |
| Multi-track | `multi-track/` | Audio tracks, lock/mute/solo/arm |
| Recording Engine | `recording-engine/` | Logical buffer/chunks; stub mic devices |
| Clip Manager | `clip-manager/` | Place/move/select audio clips |
| Trim / Split | `trim-tool/`, `split-tool/` | In/out + razor split |
| Fades | `fades/` | Fade in/out + crossfade envelopes |
| Clip Gain | `clip-gain/` | Per-clip gain dB |
| Silence Detection | `silence-detection/` | Peak/waveform algorithm (stub peaks OK) |
| Mixer | `mixer/` | Channel strip controller |
| Volume Automation | `volume-automation/` | Breakpoint lanes |
| Pan / Mute / Solo | `pan-controls/`, `mute-solo/` | Mix routing controls |
| Master Bus | `master-bus/` | Master volume + ceiling |
| Peak / Loudness | `meters/` | Peak + LUFS-like **beta estimate** |
| Effects (DSP graph) | `dsp-graph/` | EQ/comp/limiter/NR/normalize stubs |
| Version History | `version-history/` | Bridges project-asset versions |
| Undo / Autosave / Recovery | `undo-redo/`, `autosave/`, `recovery/` | Pattern-aligned with video |
| Export Presets | `export-presets/` | wav/mp3/aac placeholders via export queue |

## Explicitly out of scope / known beta limits

- No native mic I/O or real audio device drivers
- Effects are DSP **parameter graphs + deterministic process stubs** (not pro DSP libraries)
- Loudness meter is a **beta LUFS-like estimate** from stub samples (not ITU-R BS.1770)
- Export presets enqueue delivery jobs — **no real encode**
- No multi-user live edit sync; collaboration remains optional/read-only

## Usage

```ts
import { createAudioWorkspace } from "@arjun-automation-studio/kernel";

const ae = createAudioWorkspace();
ae.boot();
ae.foundation.projects.create({ id: "p1", name: "Podcast" });
ae.openSession({
  sessionId: "s1",
  workspaceId: "ae-1",
  projectId: "p1",
  timelineId: "atl1",
});

ae.clips.place({ id: "c1", trackId: ae.tracks.list()[0]!.id, mediaId: "m1", startMs: 0 });
ae.fades.fadeIn("c1", 100);
ae.mixer.setChannelVolume(ae.tracks.list()[0]!.id, -3);
ae.exportPresets.enqueueExport({ presetId: "wav-48k-24", projectId: "p1", timelineId: "atl1" });
expect(ae.verify().ok).toBe(true);
```

## Verification

- Unit: `tests/unit/audio-editing-release-0.2.test.ts`
- Integration: `tests/integration/audio-editing-release-0.2.test.ts`
- Performance: `tests/workspace/audio-editing-performance.test.ts`
- Accessibility: `tests/workspace/audio-editing-a11y.test.ts`
- Workflow: `tests/workflow/audio-editing-professional.test.ts`
- E2E: `tests/e2e/audio-editing-release-0.2-e2e.test.ts`
- Architecture: `tests/architecture/audio-editing-boundary.test.ts`

## Release notes

See [RELEASE_NOTES.md](./RELEASE_NOTES.md).
