import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineRecord } from "../../media-engine/types.js";
import type { AudioClipManager } from "../clip-manager/audio-clip-manager.js";
import type { MultiTrackManager } from "../multi-track/multi-track.js";

export interface AudioTimelineSession {
  readonly sessionId: string;
  readonly workspaceId: string;
  readonly projectId: string;
  readonly timelineId: string;
  durationMs(): number;
  getTimeline(): TimelineRecord;
}

export interface OpenAudioTimelineInput {
  readonly sessionId: string;
  readonly workspaceId: string;
  readonly projectId: string;
  readonly timelineId: string;
  readonly timelineName?: string;
  readonly sampleRateHz?: number;
}

export interface AudioTimeline {
  open(input: OpenAudioTimelineInput): AudioTimelineSession;
  close(): void;
  getSession(): AudioTimelineSession | undefined;
  bindControllers(controllers: {
    tracks: MultiTrackManager;
    clips: AudioClipManager;
  }): void;
  getControllers():
    | { tracks: MultiTrackManager; clips: AudioClipManager }
    | undefined;
}

/**
 * Audio Timeline session over media-engine timeline data model (audio-kind tracks).
 */
export function createAudioTimeline(deps: {
  events: EventBus;
  timelineModel: TimelineDataModel;
}): AudioTimeline {
  const { events, timelineModel } = deps;
  let session: AudioTimelineSession | undefined;
  let controllers:
    | { tracks: MultiTrackManager; clips: AudioClipManager }
    | undefined;

  return {
    open(input) {
      if (session) {
        throw new Error("Audio timeline session already open");
      }
      let record = timelineModel.getTimeline(input.timelineId);
      if (!record) {
        record = timelineModel.createTimeline({
          id: input.timelineId,
          name: input.timelineName ?? `Audio ${input.timelineId}`,
          projectId: input.projectId,
          frameRate: 1,
          durationMs: 0,
        });
      }
      session = Object.freeze({
        sessionId: input.sessionId,
        workspaceId: input.workspaceId,
        projectId: input.projectId,
        timelineId: input.timelineId,
        durationMs() {
          return timelineModel.getTimeline(input.timelineId)?.durationMs ?? 0;
        },
        getTimeline() {
          const tl = timelineModel.getTimeline(input.timelineId);
          if (!tl) {
            throw new Error(`Timeline missing: ${input.timelineId}`);
          }
          return tl;
        },
      });
      events.publish("audio-editing.timeline.opened", {
        sessionId: input.sessionId,
        timelineId: input.timelineId,
        projectId: input.projectId,
        sampleRateHz: input.sampleRateHz ?? 48_000,
      });
      return session;
    },

    close() {
      if (!session) {
        return;
      }
      const { sessionId, timelineId } = session;
      session = undefined;
      controllers = undefined;
      events.publish("audio-editing.timeline.closed", {
        sessionId,
        timelineId,
      });
    },

    getSession() {
      return session;
    },

    bindControllers(next) {
      controllers = next;
    },

    getControllers() {
      return controllers;
    },
  };
}
