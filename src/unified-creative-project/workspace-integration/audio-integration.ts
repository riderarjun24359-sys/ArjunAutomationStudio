import type { AudioWorkspace } from "../../audio-editing/audio-editing-workspace.js";
import type { SharedProjectContext } from "./shared-project-context.js";

export interface AudioWorkspaceIntegration {
  attach(projectId: string): void;
  openEditingSession(input: {
    sessionId: string;
    timelineId: string;
    timelineName?: string;
  }): void;
  isAttached(): boolean;
  workspace(): AudioWorkspace;
}

export function createAudioWorkspaceIntegration(deps: {
  audio: AudioWorkspace;
  context: SharedProjectContext;
}): AudioWorkspaceIntegration {
  let attachedProjectId: string | undefined;

  return {
    attach(projectId) {
      const ctx = deps.context.get();
      if (!ctx || ctx.projectId !== projectId) {
        throw new Error("Shared project context mismatch for audio attach");
      }
      deps.context.attach("audio");
      attachedProjectId = projectId;
    },

    openEditingSession(input) {
      if (!attachedProjectId) {
        throw new Error("Audio workspace not attached to project");
      }
      deps.audio.openSession({
        sessionId: input.sessionId,
        projectId: attachedProjectId,
        timelineId: input.timelineId,
        ...(input.timelineName !== undefined
          ? { timelineName: input.timelineName }
          : {}),
        createDefaultTracks: true,
      });
      deps.context.setSession("audio", input.sessionId);
      deps.context.setActive("audio");
    },

    isAttached() {
      return attachedProjectId !== undefined;
    },

    workspace() {
      return deps.audio;
    },
  };
}
