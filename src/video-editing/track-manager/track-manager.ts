import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { MediaKind, TimelineTrack } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { TrackFlags } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface ManagedTrack extends TimelineTrack {
  readonly flags: TrackFlags;
}

export interface TrackManager {
  addTrack(input: {
    id: string;
    name: string;
    kind?: MediaKind | "mixed";
  }): ManagedTrack;
  removeTrack(trackId: string, options?: { force?: boolean }): ManagedTrack;
  reorderTracks(orderedTrackIds: readonly string[]): readonly ManagedTrack[];
  setFlags(trackId: string, flags: Partial<TrackFlags>): ManagedTrack;
  get(trackId: string): ManagedTrack | undefined;
  list(): readonly ManagedTrack[];
  isLocked(trackId: string): boolean;
  replaceFlags(entries: ReadonlyMap<string, TrackFlags>): void;
  exportFlags(): ReadonlyMap<string, TrackFlags>;
}

const DEFAULT_FLAGS: TrackFlags = Object.freeze({
  locked: false,
  muted: false,
  solo: false,
});

export function createTrackManager(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): TrackManager {
  const { events, timeline, timelineId, sessionId, undoRedo, markDirty } = deps;
  const flagsByTrack = new Map<string, TrackFlags>();

  function asManaged(track: TimelineTrack): ManagedTrack {
    const flags = flagsByTrack.get(track.id) ?? DEFAULT_FLAGS;
    return Object.freeze({ ...track, flags });
  }

  function emitFlags(trackId: string, flags: TrackFlags): void {
    events.publish("video-editing.track.flags-changed", {
      sessionId: sessionId(),
      trackId,
      ...flags,
    });
  }

  function restoreFlags(entries: ReadonlyMap<string, TrackFlags>): void {
    flagsByTrack.clear();
    for (const [k, v] of entries) {
      flagsByTrack.set(k, v);
    }
  }

  return {
    addTrack(input) {
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(flagsByTrack);
      const track = timeline.addTrack({
        id: input.id,
        timelineId: timelineId(),
        name: input.name,
        kind: input.kind ?? "video",
      });
      flagsByTrack.set(track.id, { ...DEFAULT_FLAGS });
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-add-track-${input.id}`,
          label: `Add track ${input.name}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(flagsByTrack),
          restoreFlags,
          markDirty,
        }),
      );
      return asManaged(track);
    },

    removeTrack(trackId, options) {
      const managed = this.get(trackId);
      if (!managed) {
        throw new Error(`Track not found: ${trackId}`);
      }
      if (managed.flags.locked) {
        throw new Error(`Track is locked: ${trackId}`);
      }
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(flagsByTrack);
      timeline.removeTrack(trackId, options);
      flagsByTrack.delete(trackId);
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-remove-track-${trackId}`,
          label: `Remove track ${trackId}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(flagsByTrack),
          restoreFlags,
          markDirty,
        }),
      );
      return managed;
    },

    reorderTracks(orderedTrackIds) {
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(flagsByTrack);
      const result = timeline.reorderTracks(timelineId(), orderedTrackIds);
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-reorder-tracks-${Date.now()}`,
          label: "Reorder tracks",
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(flagsByTrack),
          restoreFlags,
          markDirty,
        }),
      );
      return Object.freeze(result.map((t) => asManaged(t)));
    },

    setFlags(trackId, patch) {
      if (!timeline.getTrack(trackId)) {
        throw new Error(`Track not found: ${trackId}`);
      }
      const prev = flagsByTrack.get(trackId) ?? { ...DEFAULT_FLAGS };
      const next: TrackFlags = Object.freeze({
        locked: patch.locked ?? prev.locked,
        muted: patch.muted ?? prev.muted,
        solo: patch.solo ?? prev.solo,
      });
      flagsByTrack.set(trackId, next);
      emitFlags(trackId, next);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-track-flags-${trackId}-${Date.now()}`,
        label: `Set flags on ${trackId}`,
        execute: () => {
          flagsByTrack.set(trackId, next);
          emitFlags(trackId, next);
          markDirty();
        },
        undo: () => {
          flagsByTrack.set(trackId, prev);
          emitFlags(trackId, prev);
          markDirty();
        },
      });
      return asManaged(timeline.getTrack(trackId)!);
    },

    get(trackId) {
      const track = timeline.getTrack(trackId);
      return track ? asManaged(track) : undefined;
    },

    list() {
      return Object.freeze(
        timeline.listTracks(timelineId()).map((t) => asManaged(t)),
      );
    },

    isLocked(trackId) {
      return (flagsByTrack.get(trackId) ?? DEFAULT_FLAGS).locked;
    },

    replaceFlags(entries) {
      restoreFlags(entries);
    },

    exportFlags() {
      return new Map(flagsByTrack);
    },
  };
}
