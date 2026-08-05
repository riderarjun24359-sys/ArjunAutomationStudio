import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { MultiTrackManager } from "../multi-track/multi-track.js";
import type { AudioSelection, AudioTrackFlags } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface PlaceAudioClipInput {
  readonly id: string;
  readonly trackId: string;
  readonly mediaId: string;
  readonly startMs: number;
  readonly inPointMs?: number;
  readonly outPointMs?: number;
  readonly name?: string;
  readonly mediaDurationMs?: number;
}

export interface AudioClipManager {
  place(input: PlaceAudioClipInput): TimelineClip;
  placeMany(inputs: readonly PlaceAudioClipInput[]): readonly TimelineClip[];
  move(clipId: string, startMs: number, trackId?: string): TimelineClip;
  remove(clipId: string): TimelineClip;
  select(clipIds: readonly string[], trackIds?: readonly string[]): AudioSelection;
  clearSelection(): AudioSelection;
  getSelection(): AudioSelection;
  get(clipId: string): TimelineClip | undefined;
  list(): readonly TimelineClip[];
  listOnTrack(trackId: string): readonly TimelineClip[];
}

export function createAudioClipManager(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: MultiTrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
  onSelectionChanged?: (selection: AudioSelection) => void;
}): AudioClipManager {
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

  let selection: AudioSelection = Object.freeze({
    clipIds: Object.freeze([] as string[]),
    trackIds: Object.freeze([] as string[]),
  });

  function setSelection(next: AudioSelection): AudioSelection {
    selection = Object.freeze({
      clipIds: Object.freeze([...next.clipIds]),
      trackIds: Object.freeze([...next.trackIds]),
    });
    events.publish("audio-editing.selection.changed", {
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
    beforeFlags: ReadonlyMap<string, AudioTrackFlags>,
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

  function placeOne(input: PlaceAudioClipInput): TimelineClip {
    assertTrackEditable(input.trackId);
    const mediaDuration = input.mediaDurationMs ?? 60_000;
    const inPointMs = input.inPointMs ?? 0;
    const outPointMs = input.outPointMs ?? mediaDuration;
    if (outPointMs < inPointMs) {
      throw new Error("outPointMs must be >= inPointMs");
    }
    return timeline.addClip({
      id: input.id,
      trackId: input.trackId,
      mediaId: input.mediaId,
      inPointMs,
      outPointMs,
      startMs: input.startMs,
      ...(input.name !== undefined ? { name: input.name } : {}),
    });
  }

  return {
    place(input) {
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const clip = placeOne(input);
      markDirty();
      pushTimelineEdit(
        `cmd-aplace-${input.id}`,
        `Place audio clip ${input.id}`,
        flagsBefore,
        before,
      );
      events.publish("audio-editing.clip.placed", {
        sessionId: sessionId(),
        clipId: clip.id,
        trackId: clip.trackId,
      });
      return clip;
    },

    placeMany(inputs) {
      if (inputs.length === 0) {
        return Object.freeze([]);
      }
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const placed: TimelineClip[] = [];
      for (const input of inputs) {
        placed.push(placeOne(input));
      }
      markDirty();
      pushTimelineEdit(
        `cmd-aplace-many-${Date.now()}`,
        `Place ${placed.length} audio clips`,
        flagsBefore,
        before,
      );
      return Object.freeze(placed);
    },

    move(clipId, startMs, trackId) {
      const current = timeline.getClip(clipId);
      if (!current) {
        throw new Error(`Clip not found: ${clipId}`);
      }
      assertTrackEditable(current.trackId);
      if (trackId !== undefined) {
        assertTrackEditable(trackId);
      }
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const clip = timeline.updateClip(clipId, {
        startMs,
        ...(trackId !== undefined ? { trackId } : {}),
      });
      markDirty();
      pushTimelineEdit(
        `cmd-amove-${clipId}`,
        `Move audio clip ${clipId}`,
        flagsBefore,
        before,
      );
      events.publish("audio-editing.clip.moved", {
        sessionId: sessionId(),
        clipId,
        startMs: clip.startMs,
      });
      return clip;
    },

    remove(clipId) {
      const current = timeline.getClip(clipId);
      if (!current) {
        throw new Error(`Clip not found: ${clipId}`);
      }
      assertTrackEditable(current.trackId);
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const removed = timeline.removeClip(clipId);
      markDirty();
      pushTimelineEdit(
        `cmd-arm-${clipId}`,
        `Remove audio clip ${clipId}`,
        flagsBefore,
        before,
      );
      events.publish("audio-editing.clip.removed", {
        sessionId: sessionId(),
        clipId,
      });
      return removed;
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
