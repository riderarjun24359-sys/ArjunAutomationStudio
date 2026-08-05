import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MultiTrackManager } from "../multi-track/multi-track.js";
import type { AudioTrackFlags } from "../types.js";

export interface MuteSoloService {
  getFlags(trackId: string): AudioTrackFlags;
  setMute(trackId: string, muted: boolean): AudioTrackFlags;
  setSolo(trackId: string, solo: boolean): AudioTrackFlags;
  toggleMute(trackId: string): AudioTrackFlags;
  toggleSolo(trackId: string): AudioTrackFlags;
  /** Effective mute considering solo group (any solo ⇒ non-solo muted). */
  isEffectivelyMuted(trackId: string): boolean;
  clearSolos(): void;
}

export function createMuteSoloService(deps: {
  events: EventBus;
  sessionId: () => string;
  tracks: MultiTrackManager;
}): MuteSoloService {
  const { events, sessionId, tracks } = deps;

  function anySolo(): boolean {
    return tracks.list().some((t) => t.flags.solo);
  }

  return {
    getFlags(trackId) {
      const t = tracks.get(trackId);
      if (!t) {
        throw new Error(`Track not found: ${trackId}`);
      }
      return t.flags;
    },

    setMute(trackId, muted) {
      const t = tracks.setFlags(trackId, { muted });
      events.publish("audio-editing.mute.changed", {
        sessionId: sessionId(),
        trackId,
        muted,
      });
      return t.flags;
    },

    setSolo(trackId, solo) {
      const t = tracks.setFlags(trackId, { solo });
      events.publish("audio-editing.solo.changed", {
        sessionId: sessionId(),
        trackId,
        solo,
      });
      return t.flags;
    },

    toggleMute(trackId) {
      const flags = this.getFlags(trackId);
      return this.setMute(trackId, !flags.muted);
    },

    toggleSolo(trackId) {
      const flags = this.getFlags(trackId);
      return this.setSolo(trackId, !flags.solo);
    },

    isEffectivelyMuted(trackId) {
      const flags = this.getFlags(trackId);
      if (flags.muted) {
        return true;
      }
      if (anySolo() && !flags.solo) {
        return true;
      }
      return false;
    },

    clearSolos() {
      for (const t of tracks.list()) {
        if (t.flags.solo) {
          tracks.setFlags(t.id, { solo: false });
        }
      }
    },
  };
}
