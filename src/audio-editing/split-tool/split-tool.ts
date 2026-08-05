import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { MultiTrackManager } from "../multi-track/multi-track.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface SplitResult {
  readonly left: TimelineClip;
  readonly right: TimelineClip;
}

export interface SplitTool {
  splitAt(clipId: string, atMs: number): SplitResult;
  splitSelected(atMs: number, clipIds: readonly string[]): readonly SplitResult[];
}

let splitSeq = 0;

export function createSplitTool(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: MultiTrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): SplitTool {
  const { events, timeline, timelineId, sessionId, tracks, undoRedo, markDirty } =
    deps;

  function splitOne(clipId: string, atMs: number): SplitResult {
    const clip = timeline.getClip(clipId);
    if (!clip) {
      throw new Error(`Clip not found: ${clipId}`);
    }
    if (tracks.isLocked(clip.trackId)) {
      throw new Error(`Track is locked: ${clip.trackId}`);
    }
    const duration = clip.outPointMs - clip.inPointMs;
    const clipEnd = clip.startMs + duration;
    if (atMs <= clip.startMs || atMs >= clipEnd) {
      throw new Error(`Split point does not intersect clip: ${clipId}`);
    }
    const offset = atMs - clip.startMs;
    const splitSourceIn = clip.inPointMs + offset;

    const before = timeline.exportSnapshot(timelineId());
    const flagsBefore = new Map(tracks.exportFlags());

    splitSeq += 1;
    const rightId = `${clip.id}_r${splitSeq}`;

    timeline.updateClip(clip.id, { outPointMs: splitSourceIn });
    const right = timeline.addClip({
      id: rightId,
      trackId: clip.trackId,
      mediaId: clip.mediaId,
      inPointMs: splitSourceIn,
      outPointMs: clip.outPointMs,
      startMs: atMs,
      ...(clip.name !== undefined ? { name: `${clip.name} (R)` } : {}),
    });
    const left = timeline.getClip(clip.id)!;
    markDirty();

    const after = timeline.exportSnapshot(timelineId());
    undoRedo.pushApplied(
      snapshotCommand({
        id: `cmd-asplit-${clipId}-${Date.now()}`,
        label: `Split audio clip ${clipId}`,
        timeline,
        before,
        after,
        flagsBefore,
        flagsAfter: new Map(tracks.exportFlags()),
        restoreFlags: (f) => tracks.replaceFlags(f),
        markDirty,
      }),
    );

    events.publish("audio-editing.clip.split", {
      sessionId: sessionId(),
      sourceClipId: clipId,
      leftClipId: left.id,
      rightClipId: right.id,
      atMs,
    });

    return { left, right };
  }

  return {
    splitAt(clipId, atMs) {
      return splitOne(clipId, atMs);
    },

    splitSelected(atMs, clipIds) {
      return Object.freeze(clipIds.map((id) => splitOne(id, atMs)));
    },
  };
}
