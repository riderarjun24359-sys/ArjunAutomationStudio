import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface PanControls {
  getPan(trackId: string): number;
  setPan(trackId: string, pan: number): number;
  exportAll(): ReadonlyMap<string, number>;
  importAll(entries: ReadonlyMap<string, number>): void;
}

function clamp(pan: number): number {
  return Math.max(-1, Math.min(1, pan));
}

export function createPanControls(deps: {
  events: EventBus;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): PanControls {
  const { events, sessionId, undoRedo, markDirty } = deps;
  const pans = new Map<string, number>();

  return {
    getPan(trackId) {
      return pans.get(trackId) ?? 0;
    },

    setPan(trackId, pan) {
      const prev = pans.get(trackId) ?? 0;
      const next = clamp(pan);
      pans.set(trackId, next);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-pan-${trackId}-${Date.now()}`,
        label: `Pan ${trackId}`,
        execute: () => {
          pans.set(trackId, next);
          markDirty();
        },
        undo: () => {
          pans.set(trackId, prev);
          markDirty();
        },
      });
      events.publish("audio-editing.pan.changed", {
        sessionId: sessionId(),
        trackId,
        pan: next,
      });
      return next;
    },

    exportAll() {
      return new Map(pans);
    },

    importAll(entries) {
      pans.clear();
      for (const [k, v] of entries) {
        pans.set(k, clamp(v));
      }
    },
  };
}
