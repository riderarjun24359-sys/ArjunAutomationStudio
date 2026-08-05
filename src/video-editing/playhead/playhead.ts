import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { PlayheadState } from "../types.js";

/**
 * Logical playhead clock — deterministic stub; no real media decode.
 */
export interface Playhead {
  getState(): PlayheadState;
  seek(timeMs: number): PlayheadState;
  play(): PlayheadState;
  pause(): PlayheadState;
  toggle(): PlayheadState;
  setRate(rate: number): PlayheadState;
  /** Advance logical clock by deltaMs while playing (tests / stub ticker). */
  tick(deltaMs: number): PlayheadState;
}

export function createPlayhead(deps: {
  events: EventBus;
  sessionId: () => string;
  durationMs: () => number;
}): Playhead {
  const { events, sessionId, durationMs } = deps;
  let timeMs = 0;
  let playing = false;
  let rate = 1;

  function emit(): PlayheadState {
    const state: PlayheadState = Object.freeze({ timeMs, playing, rate });
    events.publish("video-editing.playhead.changed", {
      sessionId: sessionId(),
      timeMs,
      playing,
    });
    return state;
  }

  return {
    getState() {
      return Object.freeze({ timeMs, playing, rate });
    },

    seek(next) {
      // Allow scrubbing past current duration (empty/short timelines).
      timeMs = Math.max(0, next);
      return emit();
    },

    play() {
      playing = true;
      return emit();
    },

    pause() {
      playing = false;
      return emit();
    },

    toggle() {
      playing = !playing;
      return emit();
    },

    setRate(next) {
      if (next <= 0) {
        throw new Error("Playhead rate must be > 0");
      }
      rate = next;
      return emit();
    },

    tick(deltaMs) {
      if (!playing) {
        return Object.freeze({ timeMs, playing, rate });
      }
      const max = durationMs();
      timeMs = timeMs + deltaMs * rate;
      // Only clamp/stop when timeline has a positive duration.
      if (max > 0 && timeMs >= max) {
        timeMs = max;
        playing = false;
      }
      return emit();
    },
  };
}
