import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { EditingSelection, InspectorState } from "../types.js";

/**
 * Inspector Panel controller — selected clip/track properties.
 */
export interface InspectorPanelController {
  getState(): InspectorState;
  refresh(selection: EditingSelection): InspectorState;
}

export function createInspectorPanelController(deps: {
  timeline: TimelineDataModel;
  tracks: TrackManager;
}): InspectorPanelController {
  const { timeline, tracks } = deps;
  let state: InspectorState = Object.freeze({
    selectionKind: "none",
    properties: Object.freeze({}),
  });

  return {
    getState() {
      return state;
    },

    refresh(selection) {
      const clipCount = selection.clipIds.length;
      const trackCount = selection.trackIds.length;

      if (clipCount === 1 && trackCount === 0) {
        const clip = timeline.getClip(selection.clipIds[0]!);
        if (!clip) {
          state = Object.freeze({
            selectionKind: "none",
            properties: Object.freeze({}),
          });
          return state;
        }
        state = Object.freeze({
          selectionKind: "clip",
          clipId: clip.id,
          trackId: clip.trackId,
          properties: Object.freeze({
            id: clip.id,
            mediaId: clip.mediaId,
            trackId: clip.trackId,
            startMs: clip.startMs,
            inPointMs: clip.inPointMs,
            outPointMs: clip.outPointMs,
            durationMs: clip.outPointMs - clip.inPointMs,
            ...(clip.name !== undefined ? { name: clip.name } : {}),
          }),
        });
        return state;
      }

      if (trackCount === 1 && clipCount === 0) {
        const track = tracks.get(selection.trackIds[0]!);
        if (!track) {
          state = Object.freeze({
            selectionKind: "none",
            properties: Object.freeze({}),
          });
          return state;
        }
        state = Object.freeze({
          selectionKind: "track",
          trackId: track.id,
          properties: Object.freeze({
            id: track.id,
            name: track.name,
            kind: track.kind,
            order: track.order,
            locked: track.flags.locked,
            muted: track.flags.muted,
            solo: track.flags.solo,
          }),
        });
        return state;
      }

      if (clipCount + trackCount > 1) {
        state = Object.freeze({
          selectionKind: "mixed",
          properties: Object.freeze({
            clipCount,
            trackCount,
          }),
        });
        return state;
      }

      state = Object.freeze({
        selectionKind: "none",
        properties: Object.freeze({}),
      });
      return state;
    },
  };
}
