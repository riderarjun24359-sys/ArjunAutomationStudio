import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { PlayheadState } from "../types.js";

/**
 * Logical playhead clock — deterministic stub; no real media decode.
 * Sprint 19: loop region + variable rate playback.
 */
export interface Playhead {
  getState(): PlayheadState;
  seek(timeMs: number): PlayheadState;
  play(): PlayheadState;
  pause(): PlayheadState;
  toggle(): PlayheadState;
  setRate(rate: number): PlayheadState;
  setLoop(enabled: boolean, inMs?: number, outMs?: number): PlayheadState;
  /** Advance logical clock by deltaMs while playing (tests / stub ticker). */
  tick(deltaMs: number): PlayheadState;
  /** Frame step relative to frame rate (ms = 1000/fps). */
  stepFrames(frames: number, frameRate: number): PlayheadState;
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
  let loopEnabled = false;
  let loopInMs = 0;
  let loopOutMs = 0;

  function emit(): PlayheadState {
    const state: PlayheadState = Object.freeze({
      timeMs,
      playing,
      rate,
      loopEnabled,
      loopInMs,
      loopOutMs,
    });
    events.publish("video-editing.playhead.changed", {
      sessionId: sessionId(),
      timeMs,
      playing,
      rate,
      loopEnabled,
    });
    return state;
  }

  return {
    getState() {
      return Object.freeze({
        timeMs,
        playing,
        rate,
        loopEnabled,
        loopInMs,
        loopOutMs,
      });
    },

    seek(next) {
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

    setLoop(enabled, inMs, outMs) {
      loopEnabled = enabled;
      if (inMs !== undefined) {
        loopInMs = Math.max(0, inMs);
      }
      if (outMs !== undefined) {
        loopOutMs = Math.max(loopInMs, outMs);
      }
      if (loopEnabled && loopOutMs <= loopInMs) {
        const max = durationMs();
        loopOutMs = max > 0 ? max : loopInMs + 1000;
      }
      return emit();
    },

    tick(deltaMs) {
      if (!playing) {
        return this.getState();
      }
      const max = durationMs();
      timeMs = timeMs + deltaMs * rate;
      if (loopEnabled && loopOutMs > loopInMs && timeMs >= loopOutMs) {
        timeMs = loopInMs;
      } else if (max > 0 && timeMs >= max) {
        timeMs = max;
        playing = false;
      }
      return emit();
    },

    stepFrames(frames, frameRate) {
      if (frameRate <= 0) {
        throw new Error("frameRate must be > 0");
      }
      const frameMs = 1000 / frameRate;
      timeMs = Math.max(0, timeMs + frames * frameMs);
      playing = false;
      return emit();
    },
  };
}
