import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { EditingSelection, TrackFlags } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface PlaceClipInput {
  readonly id: string;
  readonly trackId: string;
  readonly mediaId: string;
  readonly startMs: number;
  readonly inPointMs?: number;
  readonly outPointMs?: number;
  readonly name?: string;
  readonly mediaDurationMs?: number;
}

export interface ClipManager {
  place(input: PlaceClipInput): TimelineClip;
  /**
   * Bulk place for large projects — single undo snapshot (Release 0.1).
   * Avoids O(n) snapshot cost of calling place() in a loop.
   */
  placeMany(inputs: readonly PlaceClipInput[]): readonly TimelineClip[];
  move(clipId: string, startMs: number, trackId?: string): TimelineClip;
  select(clipIds: readonly string[], trackIds?: readonly string[]): EditingSelection;
  clearSelection(): EditingSelection;
  getSelection(): EditingSelection;
  get(clipId: string): TimelineClip | undefined;
  list(): readonly TimelineClip[];
  listOnTrack(trackId: string): readonly TimelineClip[];
}

export function createClipManager(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: TrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
  onSelectionChanged?: (selection: EditingSelection) => void;
}): ClipManager {
  const {
    events,
    timeline,
    timelineId,
    sessionId,
    tracks,
    undoRedo,
    markDirty,
    onSelectionChanged,
  } = deps;

  let selection: EditingSelection = Object.freeze({
    clipIds: Object.freeze([] as string[]),
    trackIds: Object.freeze([] as string[]),
  });

  function setSelection(next: EditingSelection): EditingSelection {
    selection = Object.freeze({
      clipIds: Object.freeze([...next.clipIds]),
      trackIds: Object.freeze([...next.trackIds]),
    });
    events.publish("video-editing.selection.changed", {
      sessionId: sessionId(),
      clipIds: selection.clipIds,
      trackIds: selection.trackIds,
    });
    onSelectionChanged?.(selection);
    return selection;
  }

  function assertTrackEditable(trackId: string): void {
    if (tracks.isLocked(trackId)) {
      throw new Error(`Track is locked: ${trackId}`);
    }
  }

  function pushTimelineEdit(
    id: string,
    label: string,
    beforeFlags: ReadonlyMap<string, TrackFlags>,
    beforeSnap: ReturnType<TimelineDataModel["exportSnapshot"]>,
  ): void {
    const after = timeline.exportSnapshot(timelineId());
    undoRedo.pushApplied(
      snapshotCommand({
        id,
        label,
        timeline,
        before: beforeSnap,
        after,
        flagsBefore: beforeFlags,
        flagsAfter: new Map(tracks.exportFlags()),
        restoreFlags: (f) => tracks.replaceFlags(f),
        markDirty,
      }),
    );
  }

  return {
    place(input) {
      assertTrackEditable(input.trackId);
      const inPointMs = input.inPointMs ?? 0;
      const outPointMs =
        input.outPointMs ??
        (input.mediaDurationMs !== undefined
          ? inPointMs + input.mediaDurationMs
          : inPointMs + 1000);
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const clip = timeline.addClip({
        id: input.id,
        trackId: input.trackId,
        mediaId: input.mediaId,
        inPointMs,
        outPointMs,
        startMs: input.startMs,
        ...(input.name !== undefined ? { name: input.name } : {}),
      });
      const end = clip.startMs + (clip.outPointMs - clip.inPointMs);
      const tl = timeline.getTimeline(timelineId());
      if (tl && end > tl.durationMs) {
        timeline.updateTimeline(timelineId(), { durationMs: end });
      }
      markDirty();
      pushTimelineEdit(`cmd-place-${clip.id}`, `Place clip ${clip.id}`, flagsBefore, before);
      events.publish("video-editing.clip.placed", {
        sessionId: sessionId(),
        clipId: clip.id,
        trackId: clip.trackId,
        mediaId: clip.mediaId,
      });
      setSelection({ clipIds: [clip.id], trackIds: [clip.trackId] });
      return clip;
    },

    placeMany(inputs) {
      if (inputs.length === 0) {
        return Object.freeze([]);
      }
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const placed: TimelineClip[] = [];
      let maxEnd = 0;
      for (const input of inputs) {
        assertTrackEditable(input.trackId);
        const inPointMs = input.inPointMs ?? 0;
        const outPointMs =
          input.outPointMs ??
          (input.mediaDurationMs !== undefined
            ? inPointMs + input.mediaDurationMs
            : inPointMs + 1000);
        const clip = timeline.addClip({
          id: input.id,
          trackId: input.trackId,
          mediaId: input.mediaId,
          inPointMs,
          outPointMs,
          startMs: input.startMs,
          ...(input.name !== undefined ? { name: input.name } : {}),
        });
        placed.push(clip);
        maxEnd = Math.max(
          maxEnd,
          clip.startMs + (clip.outPointMs - clip.inPointMs),
        );
      }
      const tl = timeline.getTimeline(timelineId());
      if (tl && maxEnd > tl.durationMs) {
        timeline.updateTimeline(timelineId(), { durationMs: maxEnd });
      }
      markDirty();
      pushTimelineEdit(
        `cmd-place-many-${placed.length}-${Date.now()}`,
        `Place ${placed.length} clips`,
        flagsBefore,
        before,
      );
      const last = placed[placed.length - 1]!;
      events.publish("video-editing.clip.placed", {
        sessionId: sessionId(),
        clipId: last.id,
        trackId: last.trackId,
        mediaId: last.mediaId,
      });
      setSelection({ clipIds: [last.id], trackIds: [last.trackId] });
      return Object.freeze(placed);
    },

    move(clipId, startMs, trackId) {
      const current = timeline.getClip(clipId);
      if (!current) {
        throw new Error(`Clip not found: ${clipId}`);
      }
      assertTrackEditable(current.trackId);
      const nextTrackId = trackId ?? current.trackId;
      assertTrackEditable(nextTrackId);
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const clip = timeline.updateClip(clipId, {
        startMs,
        trackId: nextTrackId,
      });
      const end = clip.startMs + (clip.outPointMs - clip.inPointMs);
      const tl = timeline.getTimeline(timelineId());
      if (tl && end > tl.durationMs) {
        timeline.updateTimeline(timelineId(), { durationMs: end });
      }
      markDirty();
      pushTimelineEdit(
        `cmd-move-${clipId}-${Date.now()}`,
        `Move clip ${clipId}`,
        flagsBefore,
        before,
      );
      events.publish("video-editing.clip.moved", {
        sessionId: sessionId(),
        clipId: clip.id,
        trackId: clip.trackId,
        startMs: clip.startMs,
      });
      return clip;
    },

    select(clipIds, trackIds = []) {
      return setSelection({ clipIds, trackIds });
    },

    clearSelection() {
      return setSelection({ clipIds: [], trackIds: [] });
    },

    getSelection() {
      return selection;
    },

    get(clipId) {
      return timeline.getClip(clipId);
    },

    list() {
      return timeline.listClipsForTimeline(timelineId());
    },

    listOnTrack(trackId) {
      return timeline.listClips(trackId);
    },
  };
}
