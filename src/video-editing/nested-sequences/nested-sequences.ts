import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MediaRegistry } from "../../media-engine/media-registry/media-registry.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineClip } from "../../media-engine/types.js";
import type { AssetRegistry } from "../../project-asset-foundation/asset-registry/asset-registry.js";
import { snapshotCommand } from "../internal/snapshot-command.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

export const NESTED_MEDIA_PREFIX = "nested:";

export function nestedMediaId(timelineId: string): string {
  return `${NESTED_MEDIA_PREFIX}${timelineId}`;
}

export function parseNestedTimelineId(mediaId: string): string | undefined {
  return mediaId.startsWith(NESTED_MEDIA_PREFIX)
    ? mediaId.slice(NESTED_MEDIA_PREFIX.length)
    : undefined;
}

export interface NestedSequencePlacement {
  readonly clip: TimelineClip;
  readonly nestedTimelineId: string;
}

/**
 * Nested sequences — timeline-as-clip references using timeline data model.
 */
export interface NestedSequencesService {
  place(input: {
    id: string;
    trackId: string;
    nestedTimelineId: string;
    startMs: number;
    durationMs?: number;
    name?: string;
  }): NestedSequencePlacement;
  isNested(clipId: string): boolean;
  getNestedTimelineId(clipId: string): string | undefined;
  listNested(): readonly NestedSequencePlacement[];
  resolveDurationMs(nestedTimelineId: string): number;
}

export function createNestedSequencesService(deps: {
  events: EventBus;
  timeline: TimelineDataModel;
  media: MediaRegistry;
  assets?: AssetRegistry;
  projectId: () => string;
  timelineId: () => string;
  sessionId: () => string;
  tracks: TrackManager;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): NestedSequencesService {
  const {
    events,
    timeline,
    media,
    assets,
    projectId,
    timelineId,
    sessionId,
    tracks,
    undoRedo,
    markDirty,
  } = deps;

  function ensureNestedMedia(nestedTimelineId: string, durationMs: number): string {
    const id = nestedMediaId(nestedTimelineId);
    if (media.has(id)) {
      return id;
    }
    const assetId = `nested-asset-${nestedTimelineId}`;
    if (assets && !assets.has(assetId)) {
      assets.register({
        id: assetId,
        projectId: projectId(),
        name: `Nested ${nestedTimelineId}`,
        kind: "video",
      });
    }
    media.register({
      id,
      assetId,
      kind: "video",
      descriptor: {
        uri: `nested://timeline/${nestedTimelineId}`,
        durationMs,
      },
    });
    return id;
  }

  return {
    resolveDurationMs(nestedTimelineId) {
      const nested = timeline.getTimeline(nestedTimelineId);
      if (!nested) {
        throw new Error(`Nested timeline not found: ${nestedTimelineId}`);
      }
      return nested.durationMs > 0 ? nested.durationMs : 1000;
    },

    place(input) {
      if (input.nestedTimelineId === timelineId()) {
        throw new Error("Cannot nest a timeline inside itself");
      }
      if (!timeline.getTimeline(input.nestedTimelineId)) {
        throw new Error(`Nested timeline not found: ${input.nestedTimelineId}`);
      }
      if (tracks.isLocked(input.trackId)) {
        throw new Error(`Track is locked: ${input.trackId}`);
      }
      const duration =
        input.durationMs ?? this.resolveDurationMs(input.nestedTimelineId);
      const mediaId = ensureNestedMedia(input.nestedTimelineId, duration);
      const before = timeline.exportSnapshot(timelineId());
      const flagsBefore = new Map(tracks.exportFlags());
      const clip = timeline.addClip({
        id: input.id,
        trackId: input.trackId,
        mediaId,
        inPointMs: 0,
        outPointMs: duration,
        startMs: input.startMs,
        ...(input.name !== undefined
          ? { name: input.name }
          : { name: `Nested ${input.nestedTimelineId}` }),
      });
      const end = clip.startMs + (clip.outPointMs - clip.inPointMs);
      const tl = timeline.getTimeline(timelineId());
      if (tl && end > tl.durationMs) {
        timeline.updateTimeline(timelineId(), { durationMs: end });
      }
      markDirty();
      const after = timeline.exportSnapshot(timelineId());
      undoRedo.pushApplied(
        snapshotCommand({
          id: `cmd-nested-${input.id}`,
          label: `Place nested sequence ${input.nestedTimelineId}`,
          timeline,
          before,
          after,
          flagsBefore,
          flagsAfter: new Map(tracks.exportFlags()),
          restoreFlags: (f) => tracks.replaceFlags(f),
          markDirty,
        }),
      );
      events.publish("video-editing.nested.placed", {
        sessionId: sessionId(),
        clipId: clip.id,
        nestedTimelineId: input.nestedTimelineId,
      });
      return Object.freeze({
        clip,
        nestedTimelineId: input.nestedTimelineId,
      });
    },

    isNested(clipId) {
      const clip = timeline.getClip(clipId);
      return clip ? parseNestedTimelineId(clip.mediaId) !== undefined : false;
    },

    getNestedTimelineId(clipId) {
      const clip = timeline.getClip(clipId);
      return clip ? parseNestedTimelineId(clip.mediaId) : undefined;
    },

    listNested() {
      return Object.freeze(
        timeline
          .listClipsForTimeline(timelineId())
          .map((clip) => {
            const nestedTimelineId = parseNestedTimelineId(clip.mediaId);
            return nestedTimelineId
              ? Object.freeze({ clip, nestedTimelineId })
              : undefined;
          })
          .filter((x): x is NestedSequencePlacement => x !== undefined),
      );
    },
  };
}
