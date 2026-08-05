import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AudioClipEnvelope } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface CrossfadeResult {
  readonly leftClipId: string;
  readonly rightClipId: string;
  readonly overlapMs: number;
  readonly left: AudioClipEnvelope;
  readonly right: AudioClipEnvelope;
}

export interface FadesService {
  getEnvelope(clipId: string): AudioClipEnvelope;
  fadeIn(clipId: string, fadeInMs: number): AudioClipEnvelope;
  fadeOut(clipId: string, fadeOutMs: number): AudioClipEnvelope;
  setFades(
    clipId: string,
    fadeInMs: number,
    fadeOutMs: number,
  ): AudioClipEnvelope;
  /**
   * Apply complementary fade-out / fade-in across overlapping clips.
   * Does not move clips — logical crossfade envelopes only.
   */
  crossfade(
    leftClipId: string,
    rightClipId: string,
    overlapMs: number,
  ): CrossfadeResult;
  exportEnvelopes(): ReadonlyMap<string, AudioClipEnvelope>;
  importEnvelopes(entries: ReadonlyMap<string, AudioClipEnvelope>): void;
}

function normalize(e?: Partial<AudioClipEnvelope>): AudioClipEnvelope {
  return Object.freeze({
    gainDb: e?.gainDb ?? 0,
    fadeInMs: Math.max(0, e?.fadeInMs ?? 0),
    fadeOutMs: Math.max(0, e?.fadeOutMs ?? 0),
    pan: clampPan(e?.pan ?? 0),
    muted: e?.muted ?? false,
  });
}

function clampPan(pan: number): number {
  return Math.max(-1, Math.min(1, pan));
}

export function createFadesService(deps: {
  events: EventBus;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): FadesService {
  const { events, sessionId, undoRedo, markDirty } = deps;
  const envelopes = new Map<string, AudioClipEnvelope>();

  function set(
    clipId: string,
    next: AudioClipEnvelope,
    label: string,
  ): AudioClipEnvelope {
    const prev = normalize(envelopes.get(clipId));
    const frozen = normalize(next);
    envelopes.set(clipId, frozen);
    markDirty();
    undoRedo.pushApplied({
      id: `cmd-fade-${clipId}-${Date.now()}`,
      label,
      execute: () => {
        envelopes.set(clipId, frozen);
        markDirty();
      },
      undo: () => {
        envelopes.set(clipId, prev);
        markDirty();
      },
    });
    events.publish("audio-editing.fade.changed", {
      sessionId: sessionId(),
      clipId,
      fadeInMs: frozen.fadeInMs,
      fadeOutMs: frozen.fadeOutMs,
    });
    return frozen;
  }

  return {
    getEnvelope(clipId) {
      return normalize(envelopes.get(clipId));
    },

    fadeIn(clipId, fadeInMs) {
      const cur = normalize(envelopes.get(clipId));
      return set(clipId, { ...cur, fadeInMs }, `Fade in ${clipId}`);
    },

    fadeOut(clipId, fadeOutMs) {
      const cur = normalize(envelopes.get(clipId));
      return set(clipId, { ...cur, fadeOutMs }, `Fade out ${clipId}`);
    },

    setFades(clipId, fadeInMs, fadeOutMs) {
      const cur = normalize(envelopes.get(clipId));
      return set(clipId, { ...cur, fadeInMs, fadeOutMs }, `Set fades ${clipId}`);
    },

    crossfade(leftClipId, rightClipId, overlapMs) {
      if (overlapMs <= 0) {
        throw new Error("Crossfade overlap must be > 0");
      }
      const leftCur = normalize(envelopes.get(leftClipId));
      const rightCur = normalize(envelopes.get(rightClipId));
      const left = set(
        leftClipId,
        { ...leftCur, fadeOutMs: overlapMs },
        `Crossfade left ${leftClipId}`,
      );
      const right = set(
        rightClipId,
        { ...rightCur, fadeInMs: overlapMs },
        `Crossfade right ${rightClipId}`,
      );
      events.publish("audio-editing.crossfade.applied", {
        sessionId: sessionId(),
        leftClipId,
        rightClipId,
        overlapMs,
      });
      return Object.freeze({ leftClipId, rightClipId, overlapMs, left, right });
    },

    exportEnvelopes() {
      return new Map(envelopes);
    },

    importEnvelopes(entries) {
      envelopes.clear();
      for (const [k, v] of entries) {
        envelopes.set(k, normalize(v));
      }
    },
  };
}
