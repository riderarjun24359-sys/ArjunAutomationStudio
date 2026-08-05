import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ProjectRegistry } from "../project-registry/project-registry.js";

export interface WorkspaceProjectLink {
  readonly workspaceId: string;
  readonly projectId: string;
  readonly linkedAt: Date;
}

export interface WorkspaceProjects {
  link(workspaceId: string, projectId: string): WorkspaceProjectLink;
  unlink(workspaceId: string, projectId: string): boolean;
  listByWorkspace(workspaceId: string): readonly WorkspaceProjectLink[];
  listByProject(projectId: string): readonly WorkspaceProjectLink[];
  isLinked(workspaceId: string, projectId: string): boolean;
  clear(): void;
}

/**
 * Workspace Projects — associate projects with workspace IDs from the workspace framework.
 */
export function createWorkspaceProjects(deps: {
  projects: ProjectRegistry;
  events: EventBus;
  /** Optional existence check against workspace manager / registry */
  workspaceExists?: (workspaceId: string) => boolean;
}): WorkspaceProjects {
  const { projects, events, workspaceExists } = deps;
  const links = new Map<string, WorkspaceProjectLink>();

  function key(workspaceId: string, projectId: string): string {
    return `${workspaceId}::${projectId}`;
  }

  return {
    link(workspaceId, projectId) {
      if (!projects.has(projectId)) {
        throw new Error(`Project not found: ${projectId}`);
      }
      if (workspaceExists && !workspaceExists(workspaceId)) {
        throw new Error(`Workspace not found: ${workspaceId}`);
      }
      const k = key(workspaceId, projectId);
      const existing = links.get(k);
      if (existing) {
        return existing;
      }
      const link: WorkspaceProjectLink = Object.freeze({
        workspaceId,
        projectId,
        linkedAt: new Date(),
      });
      links.set(k, link);
      events.publish("workspace-project.linked", { workspaceId, projectId });
      return link;
    },

    unlink(workspaceId, projectId) {
      const k = key(workspaceId, projectId);
      const removed = links.delete(k);
      if (removed) {
        events.publish("workspace-project.unlinked", { workspaceId, projectId });
      }
      return removed;
    },

    listByWorkspace(workspaceId) {
      return Object.freeze(
        [...links.values()].filter((l) => l.workspaceId === workspaceId),
      );
    },

    listByProject(projectId) {
      return Object.freeze(
        [...links.values()].filter((l) => l.projectId === projectId),
      );
    },

    isLinked(workspaceId, projectId) {
      return links.has(key(workspaceId, projectId));
    },

    clear() {
      links.clear();
    },
  };
}
