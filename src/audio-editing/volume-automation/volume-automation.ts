import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { AutomationBreakpoint } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface VolumeAutomationLane {
  readonly trackId: string;
  readonly breakpoints: readonly AutomationBreakpoint[];
}

export interface VolumeAutomationService {
  listLanes(): readonly VolumeAutomationLane[];
  getLane(trackId: string): VolumeAutomationLane;
  addBreakpoint(
    trackId: string,
    timeMs: number,
    valueDb: number,
    id?: string,
  ): AutomationBreakpoint;
  removeBreakpoint(trackId: string, breakpointId: string): void;
  /** Linear interpolate volume at time (dB). */
  evaluateDb(trackId: string, timeMs: number): number;
  clearLane(trackId: string): void;
}

let bpSeq = 0;

export function createVolumeAutomationService(deps: {
  events: EventBus;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): VolumeAutomationService {
  const { events, sessionId, undoRedo, markDirty } = deps;
  const lanes = new Map<string, AutomationBreakpoint[]>();

  function sorted(trackId: string): AutomationBreakpoint[] {
    const list = lanes.get(trackId) ?? [];
    return [...list].sort((a, b) => a.timeMs - b.timeMs);
  }

  function publish(trackId: string): void {
    events.publish("audio-editing.automation.changed", {
      sessionId: sessionId(),
      trackId,
      breakpointCount: (lanes.get(trackId) ?? []).length,
    });
  }

  return {
    listLanes() {
      return Object.freeze(
        [...lanes.keys()].map((trackId) =>
          Object.freeze({
            trackId,
            breakpoints: Object.freeze(sorted(trackId)),
          }),
        ),
      );
    },

    getLane(trackId) {
      return Object.freeze({
        trackId,
        breakpoints: Object.freeze(sorted(trackId)),
      });
    },

    addBreakpoint(trackId, timeMs, valueDb, id) {
      if (timeMs < 0) {
        throw new Error("Breakpoint time must be >= 0");
      }
      const bp: AutomationBreakpoint = Object.freeze({
        id: id ?? `bp-${++bpSeq}`,
        timeMs,
        value: valueDb,
      });
      const prev = [...(lanes.get(trackId) ?? [])];
      const next = [...prev.filter((b) => b.id !== bp.id), bp];
      lanes.set(trackId, next);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-autobp-${bp.id}`,
        label: `Add automation ${trackId}`,
        execute: () => {
          lanes.set(trackId, next);
          markDirty();
        },
        undo: () => {
          lanes.set(trackId, prev);
          markDirty();
        },
      });
      publish(trackId);
      return bp;
    },

    removeBreakpoint(trackId, breakpointId) {
      const prev = [...(lanes.get(trackId) ?? [])];
      const next = prev.filter((b) => b.id !== breakpointId);
      lanes.set(trackId, next);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-rmbp-${breakpointId}`,
        label: `Remove automation ${breakpointId}`,
        execute: () => {
          lanes.set(trackId, next);
          markDirty();
        },
        undo: () => {
          lanes.set(trackId, prev);
          markDirty();
        },
      });
      publish(trackId);
    },

    evaluateDb(trackId, timeMs) {
      const bps = sorted(trackId);
      if (bps.length === 0) {
        return 0;
      }
      if (timeMs <= bps[0]!.timeMs) {
        return bps[0]!.value;
      }
      const last = bps[bps.length - 1]!;
      if (timeMs >= last.timeMs) {
        return last.value;
      }
      for (let i = 0; i < bps.length - 1; i++) {
        const a = bps[i]!;
        const b = bps[i + 1]!;
        if (timeMs >= a.timeMs && timeMs <= b.timeMs) {
          const t = (timeMs - a.timeMs) / (b.timeMs - a.timeMs || 1);
          return a.value + (b.value - a.value) * t;
        }
      }
      return 0;
    },

    clearLane(trackId) {
      const prev = [...(lanes.get(trackId) ?? [])];
      lanes.set(trackId, []);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-clear-auto-${trackId}-${Date.now()}`,
        label: `Clear automation ${trackId}`,
        execute: () => {
          lanes.set(trackId, []);
          markDirty();
        },
        undo: () => {
          lanes.set(trackId, prev);
          markDirty();
        },
      });
      publish(trackId);
    },
  };
}
