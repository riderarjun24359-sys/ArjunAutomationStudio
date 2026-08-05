import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { FadesService } from "../fades/fades.js";
import type { AudioClipEnvelope } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface ClipGainService {
  getGainDb(clipId: string): number;
  setGainDb(clipId: string, gainDb: number): AudioClipEnvelope;
  adjustGainDb(clipId: string, deltaDb: number): AudioClipEnvelope;
}

export function createClipGainService(deps: {
  events: EventBus;
  sessionId: () => string;
  fades: FadesService;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): ClipGainService {
  const { events, sessionId, fades, undoRedo, markDirty } = deps;

  return {
    getGainDb(clipId) {
      return fades.getEnvelope(clipId).gainDb;
    },

    setGainDb(clipId, gainDb) {
      if (!Number.isFinite(gainDb)) {
        throw new Error("gainDb must be finite");
      }
      const clamped = Math.max(-60, Math.min(24, gainDb));
      const prev = fades.getEnvelope(clipId);
      const next: AudioClipEnvelope = Object.freeze({
        ...prev,
        gainDb: clamped,
      });
      const map = new Map(fades.exportEnvelopes());
      map.set(clipId, next);
      fades.importEnvelopes(map);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-gain-${clipId}-${Date.now()}`,
        label: `Clip gain ${clipId}`,
        execute: () => {
          const m = new Map(fades.exportEnvelopes());
          m.set(clipId, next);
          fades.importEnvelopes(m);
          markDirty();
        },
        undo: () => {
          const m = new Map(fades.exportEnvelopes());
          m.set(clipId, prev);
          fades.importEnvelopes(m);
          markDirty();
        },
      });
      events.publish("audio-editing.clip.gain-changed", {
        sessionId: sessionId(),
        clipId,
        gainDb: clamped,
      });
      return next;
    },

    adjustGainDb(clipId, deltaDb) {
      return this.setGainDb(clipId, this.getGainDb(clipId) + deltaDb);
    },
  };
}
