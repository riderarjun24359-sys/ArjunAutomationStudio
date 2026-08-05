import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { MultiTrackManager } from "../multi-track/multi-track.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface TrimTool {
  trimIn(clipId: string, inPointMs: number): TimelineClip;
  trimOut(clipId: string, outPointMs: number): TimelineClip;
  trim(clipId: string, inPointMs: number, outPointMs: number): TimelineClip;
}

export function createTrimTool(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: MultiTrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): TrimTool {
  const { events, timeline, timelineId, sessionId, tracks, undoRedo, markDirty } =
    deps;

  function applyTrim(
    clipId: string,
    inPointMs: number,
    outPointMs: number,
  ): TimelineClip {
    const current = timeline.getClip(clipId);
    if (!current) {
      throw new Error(`Clip not found: ${clipId}`);
    }
    if (tracks.isLocked(current.trackId)) {
      throw new Error(`Track is locked: ${current.trackId}`);
    }
    if (outPointMs < inPointMs) {
      throw new Error("outPointMs must be >= inPointMs");
    }
    const before = timeline.exportSnapshot(timelineId());
    const flagsBefore = new Map(tracks.exportFlags());
    const clip = timeline.updateClip(clipId, { inPointMs, outPointMs });
    markDirty();
    const after = timeline.exportSnapshot(timelineId());
    undoRedo.pushApplied(
      snapshotCommand({
        id: `cmd-atrim-${clipId}-${Date.now()}`,
        label: `Trim audio clip ${clipId}`,
        timeline,
        before,
        after,
        flagsBefore,
        flagsAfter: new Map(tracks.exportFlags()),
        restoreFlags: (f) => tracks.replaceFlags(f),
        markDirty,
      }),
    );
    events.publish("audio-editing.clip.trimmed", {
      sessionId: sessionId(),
      clipId: clip.id,
      inPointMs: clip.inPointMs,
      outPointMs: clip.outPointMs,
    });
    return clip;
  }

  return {
    trimIn(clipId, inPointMs) {
      const current = timeline.getClip(clipId);
      if (!current) {
        throw new Error(`Clip not found: ${clipId}`);
      }
      return applyTrim(clipId, inPointMs, current.outPointMs);
    },

    trimOut(clipId, outPointMs) {
      const current = timeline.getClip(clipId);
      if (!current) {
        throw new Error(`Clip not found: ${clipId}`);
      }
      return applyTrim(clipId, current.inPointMs, outPointMs);
    },

    trim(clipId, inPointMs, outPointMs) {
      return applyTrim(clipId, inPointMs, outPointMs);
    },
  };
}
