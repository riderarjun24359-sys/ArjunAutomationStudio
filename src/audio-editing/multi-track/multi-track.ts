import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineTrack } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { AudioTrackFlags } from "../types.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface ManagedAudioTrack extends TimelineTrack {
  readonly flags: AudioTrackFlags;
  readonly color: string;
}

export interface MultiTrackManager {
  addTrack(input: {
    id: string;
    name: string;
    color?: string;
  }): ManagedAudioTrack;
  removeTrack(trackId: string, options?: { force?: boolean }): ManagedAudioTrack;
  reorderTracks(orderedTrackIds: readonly string[]): readonly ManagedAudioTrack[];
  setFlags(trackId: string, flags: Partial<AudioTrackFlags>): ManagedAudioTrack;
  setColor(trackId: string, color: string): ManagedAudioTrack;
  get(trackId: string): ManagedAudioTrack | undefined;
  list(): readonly ManagedAudioTrack[];
  isLocked(trackId: string): boolean;
  replaceFlags(entries: ReadonlyMap<string, AudioTrackFlags>): void;
  exportFlags(): ReadonlyMap<string, AudioTrackFlags>;
  replaceColors(entries: ReadonlyMap<string, string>): void;
  exportColors(): ReadonlyMap<string, string>;
}

const DEFAULT_FLAGS: AudioTrackFlags = Object.freeze({
  locked: false,
  muted: false,
  solo: false,
  armed: false,
});

const DEFAULT_COLORS = [
  "#2E8B57",
  "#4682B4",
  "#CD853F",
  "#708090",
  "#556B2F",
  "#8B4513",
] as const;

export function createMultiTrackManager(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): MultiTrackManager {
  const { events, timeline, timelineId, sessionId, undoRedo, markDirty } = deps;
  const flagsByTrack = new Map<string, AudioTrackFlags>();
  const colorsByTrack = new Map<string, string>();
  let colorCursor = 0;

  function normalizeFlags(flags?: AudioTrackFlags): AudioTrackFlags {
    return Object.freeze({
      locked: flags?.locked ?? false,
      muted: flags?.muted ?? false,
      solo: flags?.solo ?? false,
      armed: flags?.armed ?? false,
    });
  }

  function asManaged(track: TimelineTrack): ManagedAudioTrack {
    const flags = normalizeFlags(flagsByTrack.get(track.id));
    const color =
      colorsByTrack.get(track.id) ??
      DEFAULT_COLORS[track.order % DEFAULT_COLORS.length]!;
    return Object.freeze({ ...track, flags, color });
  }

  function restoreFlags(entries: ReadonlyMap<string, AudioTrackFlags>): void {
    flagsByTrack.clear();
    for (const [k, v] of entries) {
      flagsByTrack.set(k, normalizeFlags(v));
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
        kind: "audio",
      });
      flagsByTrack.set(track.id, { ...DEFAULT_FLAGS });
      const color =
        input.color ??
        DEFAULT_COLORS[colorCursor++ % DEFAULT_COLORS.length]!;
      colorsByTrack.set(track.id, color);
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-add-atrack-${input.id}`,
          label: `Add audio track ${input.name}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(flagsByTrack),
          restoreFlags,
          markDirty,
        }),
      );
      events.publish("audio-editing.track.added", {
        sessionId: sessionId(),
        trackId: track.id,
      });
      return asManaged(track);
    },

    removeTrack(trackId, options) {
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(flagsByTrack);
      const removed = timeline.removeTrack(trackId, options);
      flagsByTrack.delete(trackId);
      colorsByTrack.delete(trackId);
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-rm-atrack-${trackId}`,
          label: `Remove audio track ${trackId}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(flagsByTrack),
          restoreFlags,
          markDirty,
        }),
      );
      events.publish("audio-editing.track.removed", {
        sessionId: sessionId(),
        trackId,
      });
      return asManaged(removed);
    },

    reorderTracks(orderedTrackIds) {
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(flagsByTrack);
      const tracks = timeline.reorderTracks(timelineId(), orderedTrackIds);
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-reorder-atracks-${Date.now()}`,
          label: "Reorder audio tracks",
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(flagsByTrack),
          restoreFlags,
          markDirty,
        }),
      );
      return Object.freeze(tracks.map(asManaged));
    },

    setFlags(trackId, partial) {
      const track = timeline.getTrack(trackId);
      if (!track) {
        throw new Error(`Track not found: ${trackId}`);
      }
      const prev = normalizeFlags(flagsByTrack.get(trackId));
      const next = normalizeFlags({ ...prev, ...partial });
      flagsByTrack.set(trackId, next);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-aflags-${trackId}-${Date.now()}`,
        label: `Set flags ${trackId}`,
        execute: () => {
          flagsByTrack.set(trackId, next);
          markDirty();
        },
        undo: () => {
          flagsByTrack.set(trackId, prev);
          markDirty();
        },
      });
      events.publish("audio-editing.track.flags-changed", {
        sessionId: sessionId(),
        trackId,
        ...next,
      });
      return asManaged(track);
    },

    setColor(trackId, color) {
      const track = timeline.getTrack(trackId);
      if (!track) {
        throw new Error(`Track not found: ${trackId}`);
      }
      const prev = colorsByTrack.get(trackId);
      colorsByTrack.set(trackId, color);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-acolor-${trackId}-${Date.now()}`,
        label: `Set color ${trackId}`,
        execute: () => {
          colorsByTrack.set(trackId, color);
          markDirty();
        },
        undo: () => {
          if (prev === undefined) {
            colorsByTrack.delete(trackId);
          } else {
            colorsByTrack.set(trackId, prev);
          }
          markDirty();
        },
      });
      return asManaged(track);
    },

    get(trackId) {
      const track = timeline.getTrack(trackId);
      return track ? asManaged(track) : undefined;
    },

    list() {
      return Object.freeze(
        timeline.listTracks(timelineId()).map(asManaged),
      );
    },

    isLocked(trackId) {
      return normalizeFlags(flagsByTrack.get(trackId)).locked;
    },

    replaceFlags(entries) {
      restoreFlags(entries);
    },

    exportFlags() {
      return new Map(flagsByTrack);
    },

    replaceColors(entries) {
      colorsByTrack.clear();
      for (const [k, v] of entries) {
        colorsByTrack.set(k, v);
      }
    },

    exportColors() {
      return new Map(colorsByTrack);
    },
  };
}
