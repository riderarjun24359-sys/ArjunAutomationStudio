import type { TrackManager } from "../track-manager/track-manager.js";
import type { AudioControls } from "../audio-controls/audio-controls.js";

export interface AudioMeterReading {
  readonly trackId: string;
  readonly levelDb: number;
  readonly peakDb: number;
  readonly muted: boolean;
  readonly solo: boolean;
  readonly silenced: boolean;
}

/**
 * Audio meters — logical levels from volume + mute/solo state (no DSP).
 */
export interface AudioMeters {
  read(timeMs?: number): readonly AudioMeterReading[];
  readTrack(trackId: string): AudioMeterReading;
}

export function createAudioMeters(deps: {
  tracks: TrackManager;
  audio: AudioControls;
}): AudioMeters {
  const { tracks, audio } = deps;

  function anySolo(): boolean {
    return tracks.list().some((t) => t.flags.solo);
  }

  function reading(trackId: string): AudioMeterReading {
    const track = tracks.get(trackId);
    if (!track) {
      throw new Error(`Track not found: ${trackId}`);
    }
    const env = audio.getTrackEnvelope(trackId);
    const soloActive = anySolo();
    const silenced =
      track.flags.muted ||
      env.muted ||
      (soloActive && !track.flags.solo);
    const levelDb = silenced ? -96 : env.volumeDb;
    const peakDb = silenced ? -96 : Math.min(0, env.volumeDb + 3);
    return Object.freeze({
      trackId,
      levelDb,
      peakDb,
      muted: track.flags.muted || env.muted,
      solo: track.flags.solo,
      silenced,
    });
  }

  return {
    read() {
      return Object.freeze(
        tracks
          .list()
          .filter((t) => t.kind === "audio" || t.kind === "mixed")
          .map((t) => reading(t.id)),
      );
    },
    readTrack(trackId) {
      return reading(trackId);
    },
  };
}
