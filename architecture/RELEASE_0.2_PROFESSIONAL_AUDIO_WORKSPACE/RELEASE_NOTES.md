# Release Notes — 0.2.0 Professional Audio Workspace

## Highlights

- New **Audio Workspace** (`src/audio-editing/`, `createAudioWorkspace`) as its own workspace kind (`audio-editing`)
- Multi-track **Audio Timeline** on the shared Media Engine timeline data model
- **Recording Engine** with logical buffer/chunk capture (stub mic devices)
- Editing: **Trim**, **Split**, **Fade In/Out**, **Crossfade**, **Clip Gain**, **Silence Detection**
- Mixing: **Mixer Panel**, **Volume Automation** lanes, **Pan**, **Mute/Solo**, **Master Bus**, **Peak Meter**, **Loudness Meter** (beta estimate)
- Effects stubs: **EQ**, **Compressor**, **Limiter**, **Noise Reduction**, **Normalization** (deterministic gain/peak metadata transforms)
- Workflow: **Version History** (project-asset), **Undo/Redo**, **Autosave**, **Session Recovery**, **Export Presets** (wav/mp3/aac placeholders via export queue)
- Workspace Framework integration: panels, commands, shortcuts, a11y, theme
- Feature flag `audio-editing.release.0.2`, version `0.2.0`
- Release 0.1 video workspace remains intact

## Known beta / limits

- Mic capture is stubbed — no native audio I/O
- Effects are reference stubs, not production DSP libraries
- Loudness readings are **beta LUFS-like estimates**, not certified meters
- Export presets do not perform real encoding
- No multi-user collaborative audio editing sync

## Upgrade notes

- Import `createAudioWorkspace` from the package entry
- Register/boot independently of `createVideoEditingWorkspace`
- Kernel workspace kind union now includes `audio-editing`
