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
 * Sprint 18 editing workspace EXTENDS this model (update/remove/reorder/snapshot)
 * rather than forking a conflicting timeline representation.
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

export interface UpdateTimelineInput {
  readonly name?: string;
  readonly durationMs?: number;
  readonly frameRate?: number;
}

export interface UpdateTrackInput {
  readonly name?: string;
  readonly kind?: MediaKind | "mixed";
  readonly order?: number;
}

export interface UpdateClipInput {
  readonly trackId?: string;
  readonly mediaId?: string;
  readonly inPointMs?: number;
  readonly outPointMs?: number;
  readonly startMs?: number;
  readonly name?: string | null;
}

/** Serializable document snapshot for undo/autosave consumers (Sprint 18). */
export interface TimelineDocumentSnapshot {
  readonly timeline: TimelineRecord;
  readonly tracks: readonly TimelineTrack[];
  readonly clips: readonly TimelineClip[];
  readonly markers: readonly TimelineMarker[];
}

export interface TimelineDataModel {
  createTimeline(input: CreateTimelineInput): TimelineRecord;
  getTimeline(id: string): TimelineRecord | undefined;
  listTimelines(filter?: { projectId?: string }): readonly TimelineRecord[];
  updateTimeline(id: string, patch: UpdateTimelineInput): TimelineRecord;
  addTrack(input: CreateTrackInput): TimelineTrack;
  getTrack(id: string): TimelineTrack | undefined;
  listTracks(timelineId: string): readonly TimelineTrack[];
  updateTrack(id: string, patch: UpdateTrackInput): TimelineTrack;
  removeTrack(id: string, options?: { force?: boolean }): TimelineTrack;
  reorderTracks(
    timelineId: string,
    orderedTrackIds: readonly string[],
  ): readonly TimelineTrack[];
  addClip(input: CreateClipInput): TimelineClip;
  getClip(id: string): TimelineClip | undefined;
  listClips(trackId: string): readonly TimelineClip[];
  listClipsForTimeline(timelineId: string): readonly TimelineClip[];
  updateClip(id: string, patch: UpdateClipInput): TimelineClip;
  removeClip(id: string): TimelineClip;
  addMarker(input: CreateMarkerInput): TimelineMarker;
  listMarkers(timelineId: string): readonly TimelineMarker[];
  exportSnapshot(timelineId: string): TimelineDocumentSnapshot;
  importSnapshot(snapshot: TimelineDocumentSnapshot): TimelineDocumentSnapshot;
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

function touchTimeline(
  timelines: Map<string, TimelineRecord>,
  timelineId: string,
): TimelineRecord {
  const current = timelines.get(timelineId);
  if (!current) {
    throw new Error(`Timeline not found: ${timelineId}`);
  }
  const next: TimelineRecord = Object.freeze({
    ...current,
    updatedAt: new Date(),
  });
  timelines.set(timelineId, next);
  return next;
}

export function createTimelineDataModel(
  deps: TimelineDataModelDeps,
): TimelineDataModel {
  const { events, mediaRegistry } = deps;
  const timelines = new Map<string, TimelineRecord>();
  const tracks = new Map<string, TimelineTrack>();
  const clips = new Map<string, TimelineClip>();
  const markers = new Map<string, TimelineMarker & { timelineId: string }>();

  function requireTrack(trackId: string): TimelineTrack {
    const track = tracks.get(trackId);
    if (!track) {
      throw new Error(`Track not found: ${trackId}`);
    }
    return track;
  }

  function requireClip(clipId: string): TimelineClip {
    const clip = clips.get(clipId);
    if (!clip) {
      throw new Error(`Clip not found: ${clipId}`);
    }
    return clip;
  }

  function buildSnapshot(timelineId: string): TimelineDocumentSnapshot {
    const timeline = timelines.get(timelineId);
    if (!timeline) {
      throw new Error(`Timeline not found: ${timelineId}`);
    }
    const trackList = [...tracks.values()]
      .filter((t) => t.timelineId === timelineId)
      .sort((a, b) => a.order - b.order);
    const trackIds = new Set(trackList.map((t) => t.id));
    const clipList = [...clips.values()]
      .filter((c) => trackIds.has(c.trackId))
      .sort((a, b) => a.startMs - b.startMs);
    const markerList = [...markers.values()]
      .filter((m) => m.timelineId === timelineId)
      .map((m) => toPublicMarker(m))
      .sort((a, b) => a.timeMs - b.timeMs);
    return Object.freeze({
      timeline,
      tracks: Object.freeze(trackList),
      clips: Object.freeze(clipList),
      markers: Object.freeze(markerList),
    });
  }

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

    updateTimeline(id, patch) {
      const current = timelines.get(id);
      if (!current) {
        throw new Error(`Timeline not found: ${id}`);
      }
      const next: TimelineRecord = Object.freeze({
        ...current,
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.durationMs !== undefined
          ? { durationMs: patch.durationMs }
          : {}),
        ...(patch.frameRate !== undefined
          ? { frameRate: patch.frameRate }
          : {}),
        updatedAt: new Date(),
      });
      timelines.set(id, next);
      events.publish("media.timeline.updated", { timelineId: id });
      return next;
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
      touchTimeline(timelines, track.timelineId);
      events.publish("media.timeline.track.added", {
        timelineId: track.timelineId,
        trackId: track.id,
      });
      return track;
    },

    getTrack(id) {
      return tracks.get(id);
    },

    listTracks(timelineId) {
      return Object.freeze(
        [...tracks.values()]
          .filter((t) => t.timelineId === timelineId)
          .sort((a, b) => a.order - b.order),
      );
    },

    updateTrack(id, patch) {
      const current = requireTrack(id);
      const next: TimelineTrack = Object.freeze({
        ...current,
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.kind !== undefined ? { kind: patch.kind } : {}),
        ...(patch.order !== undefined ? { order: patch.order } : {}),
      });
      tracks.set(id, next);
      touchTimeline(timelines, next.timelineId);
      events.publish("media.timeline.track.updated", {
        timelineId: next.timelineId,
        trackId: next.id,
      });
      return next;
    },

    removeTrack(id, options) {
      const track = requireTrack(id);
      const trackClips = [...clips.values()].filter((c) => c.trackId === id);
      if (trackClips.length > 0 && !options?.force) {
        throw new Error(`Track has clips; use force to remove: ${id}`);
      }
      for (const clip of trackClips) {
        clips.delete(clip.id);
        events.publish("media.timeline.clip.removed", {
          timelineId: track.timelineId,
          trackId: track.id,
          clipId: clip.id,
        });
      }
      tracks.delete(id);
      touchTimeline(timelines, track.timelineId);
      events.publish("media.timeline.track.removed", {
        timelineId: track.timelineId,
        trackId: track.id,
      });
      return track;
    },

    reorderTracks(timelineId, orderedTrackIds) {
      if (!timelines.has(timelineId)) {
        throw new Error(`Timeline not found: ${timelineId}`);
      }
      const existing = [...tracks.values()].filter(
        (t) => t.timelineId === timelineId,
      );
      if (orderedTrackIds.length !== existing.length) {
        throw new Error("reorderTracks requires all track ids for timeline");
      }
      const idSet = new Set(existing.map((t) => t.id));
      for (const id of orderedTrackIds) {
        if (!idSet.has(id)) {
          throw new Error(`Track not on timeline: ${id}`);
        }
      }
      orderedTrackIds.forEach((id, order) => {
        const current = requireTrack(id);
        tracks.set(
          id,
          Object.freeze({
            ...current,
            order,
          }),
        );
      });
      touchTimeline(timelines, timelineId);
      events.publish("media.timeline.tracks.reordered", {
        timelineId,
        trackIds: [...orderedTrackIds],
      });
      return Object.freeze(
        orderedTrackIds.map((id) => requireTrack(id)),
      );
    },

    addClip(input) {
      const track = requireTrack(input.trackId);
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
      touchTimeline(timelines, track.timelineId);
      events.publish("media.timeline.clip.added", {
        timelineId: track.timelineId,
        trackId: track.id,
        clipId: clip.id,
        mediaId: clip.mediaId,
      });
      return clip;
    },

    getClip(id) {
      return clips.get(id);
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

    updateClip(id, patch) {
      const current = requireClip(id);
      const nextTrackId = patch.trackId ?? current.trackId;
      const nextTrack = requireTrack(nextTrackId);
      const mediaId = patch.mediaId ?? current.mediaId;
      if (!mediaRegistry.has(mediaId)) {
        throw new Error(`Media not found: ${mediaId}`);
      }
      const inPointMs = patch.inPointMs ?? current.inPointMs;
      const outPointMs = patch.outPointMs ?? current.outPointMs;
      if (outPointMs < inPointMs) {
        throw new Error("outPointMs must be >= inPointMs");
      }
      let name: string | undefined = current.name;
      if (patch.name === null) {
        name = undefined;
      } else if (patch.name !== undefined) {
        name = patch.name;
      }
      const clip: TimelineClip = Object.freeze({
        id: current.id,
        trackId: nextTrackId,
        mediaId,
        inPointMs,
        outPointMs,
        startMs: patch.startMs ?? current.startMs,
        ...(name !== undefined ? { name } : {}),
      });
      clips.set(clip.id, clip);
      touchTimeline(timelines, nextTrack.timelineId);
      events.publish("media.timeline.clip.updated", {
        timelineId: nextTrack.timelineId,
        trackId: clip.trackId,
        clipId: clip.id,
      });
      return clip;
    },

    removeClip(id) {
      const clip = requireClip(id);
      const track = requireTrack(clip.trackId);
      clips.delete(id);
      touchTimeline(timelines, track.timelineId);
      events.publish("media.timeline.clip.removed", {
        timelineId: track.timelineId,
        trackId: track.id,
        clipId: clip.id,
      });
      return clip;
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
      touchTimeline(timelines, input.timelineId);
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

    exportSnapshot(timelineId) {
      return buildSnapshot(timelineId);
    },

    importSnapshot(snapshot) {
      const timelineId = snapshot.timeline.id;
      // Remove existing timeline graph for this id
      for (const [mid, marker] of [...markers.entries()]) {
        if (marker.timelineId === timelineId) {
          markers.delete(mid);
        }
      }
      for (const [cid, clip] of [...clips.entries()]) {
        const track = tracks.get(clip.trackId);
        if (track?.timelineId === timelineId) {
          clips.delete(cid);
        }
      }
      for (const [tid, track] of [...tracks.entries()]) {
        if (track.timelineId === timelineId) {
          tracks.delete(tid);
        }
      }
      timelines.set(
        timelineId,
        Object.freeze({
          ...snapshot.timeline,
          updatedAt: new Date(),
        }),
      );
      for (const track of snapshot.tracks) {
        tracks.set(track.id, Object.freeze({ ...track }));
      }
      for (const clip of snapshot.clips) {
        if (!mediaRegistry.has(clip.mediaId)) {
          throw new Error(`Media not found: ${clip.mediaId}`);
        }
        clips.set(clip.id, Object.freeze({ ...clip }));
      }
      for (const marker of snapshot.markers) {
        markers.set(
          marker.id,
          Object.freeze({
            ...marker,
            timelineId,
          }),
        );
      }
      events.publish("media.timeline.snapshot.imported", { timelineId });
      return buildSnapshot(timelineId);
    },

    clear() {
      timelines.clear();
      tracks.clear();
      clips.clear();
      markers.clear();
    },
  };
}
