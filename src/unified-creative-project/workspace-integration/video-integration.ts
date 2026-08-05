import type { VideoEditingWorkspace } from "../../video-editing/video-editing-workspace.js";
import type { SharedProjectContext } from "./shared-project-context.js";
import type { AssetUsageTracking } from "../shared-assets/usage-tracking.js";

export interface VideoWorkspaceIntegration {
  attach(projectId: string): void;
  openEditingSession(input: {
    sessionId: string;
    timelineId: string;
    timelineName?: string;
  }): void;
  isAttached(): boolean;
  workspace(): VideoEditingWorkspace;
}

export function createVideoWorkspaceIntegration(deps: {
  video: VideoEditingWorkspace;
  context: SharedProjectContext;
  usage: AssetUsageTracking;
}): VideoWorkspaceIntegration {
  let attachedProjectId: string | undefined;

  return {
    attach(projectId) {
      const ctx = deps.context.get();
      if (!ctx || ctx.projectId !== projectId) {
        throw new Error("Shared project context mismatch for video attach");
      }
      deps.context.attach("video");
      attachedProjectId = projectId;
    },

    openEditingSession(input) {
      if (!attachedProjectId) {
        throw new Error("Video workspace not attached to project");
      }
      deps.video.openSession({
        sessionId: input.sessionId,
        projectId: attachedProjectId,
        timelineId: input.timelineId,
        ...(input.timelineName !== undefined
          ? { timelineName: input.timelineName }
          : {}),
        createDefaultTracks: true,
      });
      deps.context.setSession("video", input.sessionId);
      deps.context.setActive("video");
    },

    isAttached() {
      return attachedProjectId !== undefined;
    },

    workspace() {
      return deps.video;
    },
  };
}
