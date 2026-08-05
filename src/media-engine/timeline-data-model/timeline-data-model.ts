import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MediaRegistry } from "../media-registry/media-registry.js";
import type {
  MediaKind,
  TimelineClip,
  TimelineMarker,
  TimelineRecord,
  TimelineTrack,
} from "../types.js";

/**
 * Timeline Data Model — DATA MODEL ONLY.
 * Not a video editor, not playback, not effects/transitions.
 */

export interface CreateTimelineInput {
  readonly id: string;
  readonly name: string;
  readonly projectId?: string;
  readonly durationMs?: number;
  readonly frameRate?: number;
}

export interface CreateTrackInput {
  readonly id: string;
  readonly timelineId: string;
  readonly name: string;
  readonly kind?: MediaKind | "mixed";
  readonly order?: number;
}

export interface CreateClipInput {
  readonly id: string;
  readonly trackId: string;
  readonly mediaId: string;
  readonly inPointMs: number;
  readonly outPointMs: number;
  readonly startMs: number;
  readonly name?: string;
}

export interface CreateMarkerInput {
  readonly id: string;
  readonly timelineId: string;
  readonly timeMs: number;
  readonly label?: string;
  readonly color?: string;
}

export interface TimelineDataModel {
  createTimeline(input: CreateTimelineInput): TimelineRecord;
  getTimeline(id: string): TimelineRecord | undefined;
  listTimelines(filter?: { projectId?: string }): readonly TimelineRecord[];
  addTrack(input: CreateTrackInput): TimelineTrack;
  listTracks(timelineId: string): readonly TimelineTrack[];
  addClip(input: CreateClipInput): TimelineClip;
  listClips(trackId: string): readonly TimelineClip[];
  listClipsForTimeline(timelineId: string): readonly TimelineClip[];
  addMarker(input: CreateMarkerInput): TimelineMarker;
  listMarkers(timelineId: string): readonly TimelineMarker[];
  clear(): void;
}

export interface TimelineDataModelDeps {
  events: EventBus;
  mediaRegistry: MediaRegistry;
}

/**
 * Timeline Data Model — tracks, clips, markers, in/out points (model only).
 */
function toPublicMarker(
  marker: TimelineMarker & { timelineId: string },
): TimelineMarker {
  return Object.freeze({
    id: marker.id,
    timeMs: marker.timeMs,
    ...(marker.label !== undefined ? { label: marker.label } : {}),
    ...(marker.color !== undefined ? { color: marker.color } : {}),
  });
}

export function createTimelineDataModel(
  deps: TimelineDataModelDeps,
): TimelineDataModel {
  const { events, mediaRegistry } = deps;
  const timelines = new Map<string, TimelineRecord>();
  const tracks = new Map<string, TimelineTrack>();
  const clips = new Map<string, TimelineClip>();
  const markers = new Map<string, TimelineMarker & { timelineId: string }>();

  return {
    createTimeline(input) {
      if (timelines.has(input.id)) {
        throw new Error(`Timeline already exists: ${input.id}`);
      }
      const now = new Date();
      const record: TimelineRecord = Object.freeze({
        id: input.id,
        name: input.name,
        durationMs: input.durationMs ?? 0,
        frameRate: input.frameRate ?? 24,
        createdAt: now,
        updatedAt: now,
        ...(input.projectId !== undefined
          ? { projectId: input.projectId }
          : {}),
      });
      timelines.set(record.id, record);
      events.publish("media.timeline.created", {
        timelineId: record.id,
        ...(record.projectId !== undefined
          ? { projectId: record.projectId }
          : {}),
      });
      return record;
    },

    getTimeline(id) {
      return timelines.get(id);
    },

    listTimelines(filter) {
      let items = [...timelines.values()];
      if (filter?.projectId) {
        items = items.filter((t) => t.projectId === filter.projectId);
      }
      return Object.freeze(items);
    },

    addTrack(input) {
      if (!timelines.has(input.timelineId)) {
        throw new Error(`Timeline not found: ${input.timelineId}`);
      }
      if (tracks.has(input.id)) {
        throw new Error(`Track already exists: ${input.id}`);
      }
      const existing = [...tracks.values()].filter(
        (t) => t.timelineId === input.timelineId,
      );
      const track: TimelineTrack = Object.freeze({
        id: input.id,
        timelineId: input.timelineId,
        name: input.name,
        kind: input.kind ?? "mixed",
        order: input.order ?? existing.length,
      });
      tracks.set(track.id, track);
      events.publish("media.timeline.track.added", {
        timelineId: track.timelineId,
        trackId: track.id,
      });
      return track;
    },

    listTracks(timelineId) {
      return Object.freeze(
        [...tracks.values()]
          .filter((t) => t.timelineId === timelineId)
          .sort((a, b) => a.order - b.order),
      );
    },

    addClip(input) {
      const track = tracks.get(input.trackId);
      if (!track) {
        throw new Error(`Track not found: ${input.trackId}`);
      }
      if (!mediaRegistry.has(input.mediaId)) {
        throw new Error(`Media not found: ${input.mediaId}`);
      }
      if (input.outPointMs < input.inPointMs) {
        throw new Error("outPointMs must be >= inPointMs");
      }
      if (clips.has(input.id)) {
        throw new Error(`Clip already exists: ${input.id}`);
      }
      const clip: TimelineClip = Object.freeze({
        id: input.id,
        trackId: input.trackId,
        mediaId: input.mediaId,
        inPointMs: input.inPointMs,
        outPointMs: input.outPointMs,
        startMs: input.startMs,
        ...(input.name !== undefined ? { name: input.name } : {}),
      });
      clips.set(clip.id, clip);
      events.publish("media.timeline.clip.added", {
        timelineId: track.timelineId,
        trackId: track.id,
        clipId: clip.id,
        mediaId: clip.mediaId,
      });
      return clip;
    },

    listClips(trackId) {
      return Object.freeze(
        [...clips.values()]
          .filter((c) => c.trackId === trackId)
          .sort((a, b) => a.startMs - b.startMs),
      );
    },

    listClipsForTimeline(timelineId) {
      const trackIds = new Set(
        [...tracks.values()]
          .filter((t) => t.timelineId === timelineId)
          .map((t) => t.id),
      );
      return Object.freeze(
        [...clips.values()]
          .filter((c) => trackIds.has(c.trackId))
          .sort((a, b) => a.startMs - b.startMs),
      );
    },

    addMarker(input) {
      if (!timelines.has(input.timelineId)) {
        throw new Error(`Timeline not found: ${input.timelineId}`);
      }
      if (markers.has(input.id)) {
        throw new Error(`Marker already exists: ${input.id}`);
      }
      const marker = Object.freeze({
        id: input.id,
        timelineId: input.timelineId,
        timeMs: input.timeMs,
        ...(input.label !== undefined ? { label: input.label } : {}),
        ...(input.color !== undefined ? { color: input.color } : {}),
      });
      markers.set(marker.id, marker);
      events.publish("media.timeline.marker.added", {
        timelineId: input.timelineId,
        markerId: marker.id,
        timeMs: marker.timeMs,
      });
      return toPublicMarker(marker);
    },

    listMarkers(timelineId) {
      return Object.freeze(
        [...markers.values()]
          .filter((m) => m.timelineId === timelineId)
          .map((m) => toPublicMarker(m))
          .sort((a, b) => a.timeMs - b.timeMs),
      );
    },

    clear() {
      timelines.clear();
      tracks.clear();
      clips.clear();
      markers.clear();
    },
  };
}
