import type { ProjectRegistry } from "../../project-asset-foundation/project-registry/project-registry.js";
import type { WorkspaceProjects } from "../../project-asset-foundation/workspace-projects/workspace-projects.js";
import type { MultiWorkspaceSupport } from "../../workspace/multi-workspace/multi-workspace.js";
import type { WorkspaceManager } from "../../workspace/workspace-manager/workspace-manager.js";

/**
 * 9. Unified Project Experience — projects + workspace links + multi-workspace.
 */
export interface UnifiedProjects {
  readonly projects: ProjectRegistry;
  readonly workspaceProjects: WorkspaceProjects;
  readonly workspaces: WorkspaceManager;
  readonly multiWorkspace: MultiWorkspaceSupport;
  createProject: ProjectRegistry["create"];
  listProjects: ProjectRegistry["list"];
  switchWorkspace: MultiWorkspaceSupport["switchTo"];
  openWorkspace: MultiWorkspaceSupport["open"];
}

export function createUnifiedProjects(deps: {
  projects: ProjectRegistry;
  workspaceProjects: WorkspaceProjects;
  workspaces: WorkspaceManager;
  multiWorkspace: MultiWorkspaceSupport;
}): UnifiedProjects {
  const { projects, workspaceProjects, workspaces, multiWorkspace } = deps;
  return {
    projects,
    workspaceProjects,
    workspaces,
    multiWorkspace,
    createProject: (input) => projects.create(input),
    listProjects: () => projects.list(),
    switchWorkspace: (id) => multiWorkspace.switchTo(id),
    openWorkspace: (id) => multiWorkspace.open(id),
  };
}
