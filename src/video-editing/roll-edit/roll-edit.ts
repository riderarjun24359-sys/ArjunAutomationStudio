import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface RollEditResult {
  readonly left: TimelineClip;
  readonly right: TimelineClip;
  readonly editPointMs: number;
}

/**
 * Roll edit — move the shared edit point between two adjacent clips.
 */
export interface RollEditTool {
  roll(leftClipId: string, rightClipId: string, deltaMs: number): RollEditResult;
}

export function createRollEditTool(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: TrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): RollEditTool {
  const { events, timeline, timelineId, sessionId, tracks, undoRedo, markDirty } =
    deps;

  return {
    roll(leftClipId, rightClipId, deltaMs) {
      const left = timeline.getClip(leftClipId);
      const right = timeline.getClip(rightClipId);
      if (!left || !right) {
        throw new Error("Both clips required for roll edit");
      }
      if (left.trackId !== right.trackId) {
        throw new Error("Roll edit requires clips on the same track");
      }
      if (tracks.isLocked(left.trackId)) {
        throw new Error(`Track is locked: ${left.trackId}`);
      }

      const leftEnd = left.startMs + (left.outPointMs - left.inPointMs);
      if (Math.abs(leftEnd - right.startMs) > 2) {
        throw new Error("Clips are not adjacent for roll edit");
      }

      const nextLeftOut = left.outPointMs + deltaMs;
      const nextRightIn = right.inPointMs + deltaMs;
      const nextRightStart = right.startMs + deltaMs;

      if (nextLeftOut <= left.inPointMs) {
        throw new Error("Roll would collapse left clip");
      }
      if (right.outPointMs <= nextRightIn) {
        throw new Error("Roll would collapse right clip");
      }
      if (nextRightStart < left.startMs) {
        throw new Error("Invalid roll edit point");
      }

      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const leftNext = timeline.updateClip(leftClipId, {
        outPointMs: nextLeftOut,
      });
      const rightNext = timeline.updateClip(rightClipId, {
        inPointMs: nextRightIn,
        startMs: nextRightStart,
      });
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-roll-${leftClipId}-${rightClipId}-${Date.now()}`,
          label: `Roll edit ${leftClipId}/${rightClipId}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(tracks.exportFlags()),
          restoreFlags: (f) => tracks.replaceFlags(f),
          markDirty,
        }),
      );
      const editPointMs =
        leftNext.startMs + (leftNext.outPointMs - leftNext.inPointMs);
      events.publish("video-editing.clip.rolled", {
        sessionId: sessionId(),
        leftClipId,
        rightClipId,
        editPointMs,
        deltaMs,
      });
      return Object.freeze({
        left: leftNext,
        right: rightNext,
        editPointMs,
      });
    },
  };
}
