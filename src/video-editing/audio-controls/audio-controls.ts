import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AudioEnvelope } from "../types.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

/**
 * Volume, fade in/out, mute — per clip and per track (logical).
 * Track mute/solo also live on TrackManager flags.
 */
export interface AudioControls {
  getClipEnvelope(clipId: string): AudioEnvelope;
  setClipVolume(clipId: string, volumeDb: number): AudioEnvelope;
  setClipFade(clipId: string, fadeInMs: number, fadeOutMs: number): AudioEnvelope;
  setClipMuted(clipId: string, muted: boolean): AudioEnvelope;
  getTrackEnvelope(trackId: string): AudioEnvelope;
  setTrackVolume(trackId: string, volumeDb: number): AudioEnvelope;
  muteTrack(trackId: string, muted?: boolean): void;
  soloTrack(trackId: string, solo?: boolean): void;
  exportClipEnvelopes(): ReadonlyMap<string, AudioEnvelope>;
  exportTrackEnvelopes(): ReadonlyMap<string, AudioEnvelope>;
  importClipEnvelopes(entries: ReadonlyMap<string, AudioEnvelope>): void;
  importTrackEnvelopes(entries: ReadonlyMap<string, AudioEnvelope>): void;
}

export function createAudioControls(deps: {
  events: EventBus;
  sessionId: () => string;
  tracks: TrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): AudioControls {
  const { events, sessionId, tracks, undoRedo, markDirty } = deps;
  const clipEnv = new Map<string, AudioEnvelope>();
  const trackEnv = new Map<string, AudioEnvelope>();

  function normalize(e?: AudioEnvelope): AudioEnvelope {
    return Object.freeze({
      volumeDb: e?.volumeDb ?? 0,
      fadeInMs: e?.fadeInMs ?? 0,
      fadeOutMs: e?.fadeOutMs ?? 0,
      muted: e?.muted ?? false,
    });
  }

  function setClip(clipId: string, next: AudioEnvelope, label: string): AudioEnvelope {
    const prev = normalize(clipEnv.get(clipId));
    const frozen = normalize(next);
    clipEnv.set(clipId, frozen);
    markDirty();
    events.publish("video-editing.audio.clip-changed", {
      sessionId: sessionId(),
      clipId,
      volumeDb: frozen.volumeDb,
      muted: frozen.muted,
    });
    undoRedo.pushApplied({
      id: `cmd-audio-clip-${clipId}-${Date.now()}`,
      label,
      execute: () => {
        clipEnv.set(clipId, frozen);
        markDirty();
      },
      undo: () => {
        clipEnv.set(clipId, prev);
        markDirty();
      },
    });
    return frozen;
  }

  function setTrack(trackId: string, next: AudioEnvelope, label: string): AudioEnvelope {
    const prev = normalize(trackEnv.get(trackId));
    const frozen = normalize(next);
    trackEnv.set(trackId, frozen);
    markDirty();
    events.publish("video-editing.audio.track-changed", {
      sessionId: sessionId(),
      trackId,
      volumeDb: frozen.volumeDb,
      muted: frozen.muted,
    });
    undoRedo.pushApplied({
      id: `cmd-audio-track-${trackId}-${Date.now()}`,
      label,
      execute: () => {
        trackEnv.set(trackId, frozen);
        markDirty();
      },
      undo: () => {
        trackEnv.set(trackId, prev);
        markDirty();
      },
    });
    return frozen;
  }

  return {
    getClipEnvelope(clipId) {
      return normalize(clipEnv.get(clipId));
    },

    setClipVolume(clipId, volumeDb) {
      const prev = normalize(clipEnv.get(clipId));
      return setClip(clipId, { ...prev, volumeDb }, `Clip volume ${clipId}`);
    },

    setClipFade(clipId, fadeInMs, fadeOutMs) {
      if (fadeInMs < 0 || fadeOutMs < 0) {
        throw new Error("Fade durations must be >= 0");
      }
      const prev = normalize(clipEnv.get(clipId));
      return setClip(
        clipId,
        { ...prev, fadeInMs, fadeOutMs },
        `Clip fade ${clipId}`,
      );
    },

    setClipMuted(clipId, muted) {
      const prev = normalize(clipEnv.get(clipId));
      return setClip(clipId, { ...prev, muted }, `Clip mute ${clipId}`);
    },

    getTrackEnvelope(trackId) {
      return normalize(trackEnv.get(trackId));
    },

    setTrackVolume(trackId, volumeDb) {
      const prev = normalize(trackEnv.get(trackId));
      return setTrack(trackId, { ...prev, volumeDb }, `Track volume ${trackId}`);
    },

    muteTrack(trackId, muted = true) {
      tracks.setFlags(trackId, { muted });
    },

    soloTrack(trackId, solo = true) {
      tracks.setFlags(trackId, { solo });
    },

    exportClipEnvelopes() {
      return new Map(clipEnv);
    },

    exportTrackEnvelopes() {
      return new Map(trackEnv);
    },

    importClipEnvelopes(entries) {
      clipEnv.clear();
      for (const [k, v] of entries) {
        clipEnv.set(k, normalize(v));
      }
    },

    importTrackEnvelopes(entries) {
      trackEnv.clear();
      for (const [k, v] of entries) {
        trackEnv.set(k, normalize(v));
      }
    },
  };
}
