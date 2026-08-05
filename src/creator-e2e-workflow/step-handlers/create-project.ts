import type { StepHandler } from "./step-context.js";

/** Step 1 — Create Project via Project Registry. */
export const handleCreateProject: StepHandler = (ctx, deps) => {
  const { foundation, shell } = deps;
  const input = ctx.input;

  if (foundation.projects.has(input.projectId)) {
    return {
      kind: "failed",
      error: `Project already exists: ${input.projectId}`,
    };
  }

  const project = foundation.projects.create({
    id: input.projectId,
    name: input.projectName,
    ...(input.ownerId !== undefined ? { ownerId: input.ownerId } : {}),
  });
  ctx.projectId = project.id;

  if (input.workspaceId !== undefined) {
    if (shell && !shell.workspaces.has(input.workspaceId)) {
      shell.workspaces.create({
        id: input.workspaceId,
        name: `Workspace for ${input.projectName}`,
        kind: "project",
      });
    }
    foundation.workspaceProjects.link(input.workspaceId, project.id);
    ctx.workspaceId = input.workspaceId;
  }

  return {
    kind: "ok",
    output: {
      projectId: project.id,
      ...(ctx.workspaceId !== undefined ? { workspaceId: ctx.workspaceId } : {}),
    },
  };
};
