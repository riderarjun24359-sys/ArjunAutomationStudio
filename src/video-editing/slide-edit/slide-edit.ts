import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

/**
 * Slide edit — move clip in time; neighbors absorb the delta at their edges.
 */
export interface SlideEditTool {
  slide(clipId: string, deltaMs: number): TimelineClip;
}

export function createSlideEditTool(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: TrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): SlideEditTool {
  const { events, timeline, timelineId, sessionId, tracks, undoRedo, markDirty } =
    deps;

  return {
    slide(clipId, deltaMs) {
      const current = timeline.getClip(clipId);
      if (!current) {
        throw new Error(`Clip not found: ${clipId}`);
      }
      if (tracks.isLocked(current.trackId)) {
        throw new Error(`Track is locked: ${current.trackId}`);
      }
      if (deltaMs === 0) {
        return current;
      }

      const duration = current.outPointMs - current.inPointMs;
      const nextStart = Math.max(0, current.startMs + deltaMs);
      const actualDelta = nextStart - current.startMs;

      const onTrack = timeline
        .listClips(current.trackId)
        .filter((c) => c.id !== clipId)
        .sort((a, b) => a.startMs - b.startMs);

      const left = [...onTrack]
        .filter((c) => c.startMs + (c.outPointMs - c.inPointMs) <= current.startMs + 1)
        .pop();
      const right = onTrack.find(
        (c) => c.startMs >= current.startMs + duration - 1,
      );

      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());

      if (left && actualDelta !== 0) {
        // Grow/shrink left neighbor's out by absorbing slide
        const leftDur = left.outPointMs - left.inPointMs;
        const newLeftOut = left.outPointMs + actualDelta;
        if (newLeftOut > left.inPointMs) {
          timeline.updateClip(left.id, { outPointMs: newLeftOut });
        } else {
          timeline.updateClip(left.id, {
            outPointMs: left.inPointMs + Math.max(1, leftDur + actualDelta),
          });
        }
      }

      if (right && actualDelta !== 0) {
        timeline.updateClip(right.id, {
          startMs: Math.max(0, right.startMs + actualDelta),
        });
      }

      const clip = timeline.updateClip(clipId, { startMs: nextStart });
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-slide-${clipId}-${Date.now()}`,
          label: `Slide clip ${clipId}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(tracks.exportFlags()),
          restoreFlags: (f) => tracks.replaceFlags(f),
          markDirty,
        }),
      );
      events.publish("video-editing.clip.slid", {
        sessionId: sessionId(),
        clipId,
        deltaMs: actualDelta,
        startMs: clip.startMs,
      });
      return clip;
    },
  };
}
