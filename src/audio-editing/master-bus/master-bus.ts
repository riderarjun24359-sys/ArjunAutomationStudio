import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface MasterBusState {
  readonly volumeDb: number;
  readonly muted: boolean;
  readonly limiterCeilingDb: number;
}

export interface MasterBus {
  getState(): MasterBusState;
  setVolumeDb(volumeDb: number): MasterBusState;
  setMuted(muted: boolean): MasterBusState;
  setLimiterCeilingDb(ceilingDb: number): MasterBusState;
  /** Apply master gain to a linear peak (deterministic stub mix). */
  processPeak(linearPeak: number): number;
}

export function createMasterBus(deps: {
  events: EventBus;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): MasterBus {
  const { events, sessionId, undoRedo, markDirty } = deps;
  let state: MasterBusState = Object.freeze({
    volumeDb: 0,
    muted: false,
    limiterCeilingDb: -0.1,
  });

  function set(next: MasterBusState, label: string): MasterBusState {
    const prev = state;
    state = Object.freeze(next);
    markDirty();
    undoRedo.pushApplied({
      id: `cmd-master-${Date.now()}`,
      label,
      execute: () => {
        state = Object.freeze(next);
        markDirty();
      },
      undo: () => {
        state = prev;
        markDirty();
      },
    });
    events.publish("audio-editing.master.changed", {
      sessionId: sessionId(),
      volumeDb: state.volumeDb,
      muted: state.muted,
    });
    return state;
  }

  return {
    getState() {
      return state;
    },

    setVolumeDb(volumeDb) {
      return set({ ...state, volumeDb }, "Master volume");
    },

    setMuted(muted) {
      return set({ ...state, muted }, "Master mute");
    },

    setLimiterCeilingDb(ceilingDb) {
      return set({ ...state, limiterCeilingDb: ceilingDb }, "Master ceiling");
    },

    processPeak(linearPeak) {
      if (state.muted) {
        return 0;
      }
      const gain = Math.pow(10, state.volumeDb / 20);
      const ceiling = Math.pow(10, state.limiterCeilingDb / 20);
      return Math.min(linearPeak * gain, ceiling);
    },
  };
}
