import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineRecord } from "../../media-engine/types.js";
import type { ClipManager } from "../clip-manager/clip-manager.js";
import type { Playhead } from "../playhead/playhead.js";
import type { TrackManager } from "../track-manager/track-manager.js";
import type { EditingSelection } from "../types.js";
import type { ZoomNavigation } from "../zoom-navigation/zoom-navigation.js";

/**
 * Timeline Workspace — session owning a timeline document on Media Engine model.
 */
export interface TimelineWorkspaceSession {
  readonly sessionId: string;
  readonly workspaceId: string;
  readonly projectId: string;
  readonly timelineId: string;
  getTimeline(): TimelineRecord;
  getSelection(): EditingSelection;
  durationMs(): number;
}

export interface TimelineWorkspace {
  open(input: {
    sessionId: string;
    workspaceId: string;
    projectId: string;
    timelineId: string;
    timelineName?: string;
    frameRate?: number;
  }): TimelineWorkspaceSession;
  getSession(): TimelineWorkspaceSession | undefined;
  close(): void;
  bindControllers(controllers: {
    tracks: TrackManager;
    clips: ClipManager;
    playhead: Playhead;
    zoom: ZoomNavigation;
  }): void;
  getTracks(): TrackManager;
  getClips(): ClipManager;
  getPlayhead(): Playhead;
  getZoom(): ZoomNavigation;
}

export function createTimelineWorkspace(deps: {
  events: EventBus;
  timelineModel: TimelineDataModel;
}): TimelineWorkspace {
  const { events, timelineModel } = deps;
  let session: TimelineWorkspaceSession | undefined;
  let tracks: TrackManager | undefined;
  let clips: ClipManager | undefined;
  let playhead: Playhead | undefined;
  let zoom: ZoomNavigation | undefined;

  return {
    open(input) {
      if (session) {
        throw new Error(`Timeline session already open: ${session.sessionId}`);
      }
      let record = timelineModel.getTimeline(input.timelineId);
      if (!record) {
        record = timelineModel.createTimeline({
          id: input.timelineId,
          name: input.timelineName ?? input.timelineId,
          projectId: input.projectId,
          frameRate: input.frameRate ?? 24,
          durationMs: 0,
        });
      }
      session = {
        sessionId: input.sessionId,
        workspaceId: input.workspaceId,
        projectId: input.projectId,
        timelineId: record.id,
        getTimeline: () => {
          const tl = timelineModel.getTimeline(input.timelineId);
          if (!tl) {
            throw new Error(`Timeline missing: ${input.timelineId}`);
          }
          return tl;
        },
        getSelection: () =>
          clips?.getSelection() ??
          Object.freeze({
            clipIds: Object.freeze([] as string[]),
            trackIds: Object.freeze([] as string[]),
          }),
        durationMs: () =>
          timelineModel.getTimeline(input.timelineId)?.durationMs ?? 0,
      };
      events.publish("video-editing.session.opened", {
        sessionId: session.sessionId,
        workspaceId: session.workspaceId,
        timelineId: session.timelineId,
        projectId: session.projectId,
      });
      return session;
    },

    getSession() {
      return session;
    },

    close() {
      if (!session) {
        return;
      }
      const id = session.sessionId;
      session = undefined;
      events.publish("video-editing.session.closed", { sessionId: id });
    },

    bindControllers(controllers) {
      tracks = controllers.tracks;
      clips = controllers.clips;
      playhead = controllers.playhead;
      zoom = controllers.zoom;
    },

    getTracks() {
      if (!tracks) {
        throw new Error("Track manager not bound");
      }
      return tracks;
    },

    getClips() {
      if (!clips) {
        throw new Error("Clip manager not bound");
      }
      return clips;
    },

    getPlayhead() {
      if (!playhead) {
        throw new Error("Playhead not bound");
      }
      return playhead;
    },

    getZoom() {
      if (!zoom) {
        throw new Error("Zoom navigation not bound");
      }
      return zoom;
    },
  };
}
