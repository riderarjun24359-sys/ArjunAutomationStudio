import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineMarker } from "../../media-engine/types.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export interface MarkersService {
  add(input: {
    id: string;
    timeMs: number;
    label?: string;
    color?: string;
  }): TimelineMarker;
  remove(markerId: string): TimelineMarker;
  list(): readonly TimelineMarker[];
  get(markerId: string): TimelineMarker | undefined;
}

export function createMarkersService(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  timelineId: () => string;
  sessionId: () => string;
  tracks: TrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): MarkersService {
  const {
    events,
    timeline,
    timelineId,
    sessionId,
    tracks,
    undoRedo,
    markDirty,
  } = deps;

  return {
    add(input) {
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const marker = timeline.addMarker({
        id: input.id,
        timelineId: timelineId(),
        timeMs: input.timeMs,
        ...(input.label !== undefined ? { label: input.label } : {}),
        ...(input.color !== undefined ? { color: input.color } : {}),
      });
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-marker-add-${input.id}`,
          label: `Add marker ${input.id}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(tracks.exportFlags()),
          restoreFlags: (f) => tracks.replaceFlags(f),
          markDirty,
        }),
      );
      events.publish("video-editing.marker.added", {
        sessionId: sessionId(),
        markerId: marker.id,
        timeMs: marker.timeMs,
      });
      return marker;
    },

    remove(markerId) {
      const existing = this.get(markerId);
      if (!existing) {
        throw new Error(`Marker not found: ${markerId}`);
      }
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const snap = timeline.exportSnapshot(timelineId());
      const nextMarkers = snap.markers.filter((m) => m.id !== markerId);
      timeline.importSnapshot({
        ...snap,
        markers: Object.freeze(nextMarkers),
      });
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-marker-remove-${markerId}`,
          label: `Remove marker ${markerId}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(tracks.exportFlags()),
          restoreFlags: (f) => tracks.replaceFlags(f),
          markDirty,
        }),
      );
      events.publish("video-editing.marker.removed", {
        sessionId: sessionId(),
        markerId,
      });
      return existing;
    },

    list() {
      return timeline.listMarkers(timelineId());
    },

    get(markerId) {
      return this.list().find((m) => m.id === markerId);
    },
  };
}
