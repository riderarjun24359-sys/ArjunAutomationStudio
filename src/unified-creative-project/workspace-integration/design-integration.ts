import type { DesignWorkspace } from "../../design-editing/design-editing-workspace.js";
import type { SharedProjectContext } from "./shared-project-context.js";

export interface DesignWorkspaceIntegration {
  attach(projectId: string): void;
  openEditingSession(input: {
    sessionId: string;
    documentId: string;
    documentName?: string;
  }): void;
  isAttached(): boolean;
  workspace(): DesignWorkspace;
}

export function createDesignWorkspaceIntegration(deps: {
  design: DesignWorkspace;
  context: SharedProjectContext;
}): DesignWorkspaceIntegration {
  let attachedProjectId: string | undefined;

  return {
    attach(projectId) {
      const ctx = deps.context.get();
      if (!ctx || ctx.projectId !== projectId) {
        throw new Error("Shared project context mismatch for design attach");
      }
      deps.context.attach("design");
      attachedProjectId = projectId;
    },

    openEditingSession(input) {
      if (!attachedProjectId) {
        throw new Error("Design workspace not attached to project");
      }
      deps.design.openSession({
        sessionId: input.sessionId,
        projectId: attachedProjectId,
        documentId: input.documentId,
        ...(input.documentName !== undefined
          ? { documentName: input.documentName }
          : {}),
      });
      deps.context.setSession("design", input.sessionId);
      deps.context.setActive("design");
    },

    isAttached() {
      return attachedProjectId !== undefined;
    },

    workspace() {
      return deps.design;
    },
  };
}
