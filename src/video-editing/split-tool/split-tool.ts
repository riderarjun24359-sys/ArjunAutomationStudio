import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface SplitResult {
  readonly left: TimelineClip;
  readonly right: TimelineClip;
}

export interface SplitTool {
  splitAtPlayhead(clipId: string, playheadMs: number): SplitResult;
  splitSelected(playheadMs: number, clipIds: readonly string[]): readonly SplitResult[];
}

let splitSeq = 0;

export function createSplitTool(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: TrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): SplitTool {
  const { events, timeline, timelineId, sessionId, tracks, undoRedo, markDirty } =
    deps;

  function splitOne(clipId: string, playheadMs: number): SplitResult {
    const clip = timeline.getClip(clipId);
    if (!clip) {
      throw new Error(`Clip not found: ${clipId}`);
    }
    if (tracks.isLocked(clip.trackId)) {
      throw new Error(`Track is locked: ${clip.trackId}`);
    }
    const duration = clip.outPointMs - clip.inPointMs;
    const clipEnd = clip.startMs + duration;
    if (playheadMs <= clip.startMs || playheadMs >= clipEnd) {
      throw new Error(`Playhead does not intersect clip: ${clipId}`);
    }
    const offset = playheadMs - clip.startMs;
    const splitSourceIn = clip.inPointMs + offset;

    const before = timeline.exportSnapshot(timelineId());
    const flagsBefore = new Map(tracks.exportFlags());

    const leftId = clip.id;
    splitSeq += 1;
    const rightId = `${clip.id}_r${splitSeq}`;

    timeline.updateClip(leftId, {
      outPointMs: splitSourceIn,
    });
    const right = timeline.addClip({
      id: rightId,
      trackId: clip.trackId,
      mediaId: clip.mediaId,
      inPointMs: splitSourceIn,
      outPointMs: clip.outPointMs,
      startMs: playheadMs,
      ...(clip.name !== undefined ? { name: `${clip.name} (R)` } : {}),
    });
    const left = timeline.getClip(leftId)!;
    markDirty();

    const after = timeline.exportSnapshot(timelineId());
    undoRedo.pushApplied(
      snapshotCommand({
        id: `cmd-split-${clipId}-${Date.now()}`,
        label: `Split clip ${clipId}`,
        timeline,
        before,
        after,
        flagsBefore,
        flagsAfter: new Map(tracks.exportFlags()),
        restoreFlags: (f) => tracks.replaceFlags(f),
        markDirty,
      }),
    );

    events.publish("video-editing.clip.split", {
      sessionId: sessionId(),
      sourceClipId: clipId,
      leftClipId: left.id,
      rightClipId: right.id,
      atMs: playheadMs,
    });

    return { left, right };
  }

  return {
    splitAtPlayhead(clipId, playheadMs) {
      return splitOne(clipId, playheadMs);
    },

    splitSelected(playheadMs, clipIds) {
      return Object.freeze(clipIds.map((id) => splitOne(id, playheadMs)));
    },
  };
}
