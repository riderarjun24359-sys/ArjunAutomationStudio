import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

/**
 * Slip edit — shift media in/out while keeping timeline start + duration fixed.
 */
export interface SlipEditTool {
  slip(clipId: string, deltaMs: number): TimelineClip;
}

export function createSlipEditTool(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: TrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): SlipEditTool {
  const { events, timeline, timelineId, sessionId, tracks, undoRedo, markDirty } =
    deps;

  return {
    slip(clipId, deltaMs) {
      const current = timeline.getClip(clipId);
      if (!current) {
        throw new Error(`Clip not found: ${clipId}`);
      }
      if (tracks.isLocked(current.trackId)) {
        throw new Error(`Track is locked: ${current.trackId}`);
      }
      const duration = current.outPointMs - current.inPointMs;
      const nextIn = Math.max(0, current.inPointMs + deltaMs);
      const nextOut = nextIn + duration;
      if (nextOut < nextIn) {
        throw new Error("Invalid slip result");
      }
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const clip = timeline.updateClip(clipId, {
        inPointMs: nextIn,
        outPointMs: nextOut,
      });
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-slip-${clipId}-${Date.now()}`,
          label: `Slip clip ${clipId}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(tracks.exportFlags()),
          restoreFlags: (f) => tracks.replaceFlags(f),
          markDirty,
        }),
      );
      events.publish("video-editing.clip.slipped", {
        sessionId: sessionId(),
        clipId,
        deltaMs,
        inPointMs: clip.inPointMs,
        outPointMs: clip.outPointMs,
      });
      return clip;
    },
  };
}
