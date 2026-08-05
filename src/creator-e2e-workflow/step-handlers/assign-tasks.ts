import type { StepHandler } from "./step-context.js";

/** Step 6 — Assign Tasks via Collaboration Task Assignment + work queue. */
export const handleAssignTasks: StepHandler = (ctx, deps) => {
  const { collaboration, workQueue, shell } = deps;
  const workspaceId = ctx.workspaceId ?? ctx.input.workspaceId;

  if (!workspaceId) {
    return {
      kind: "failed",
      error: "workspaceId is required to assign tasks",
    };
  }

  if (!ctx.workQueueId) {
    return { kind: "failed", error: "Work queue has not been created" };
  }

  if (shell && !shell.workspaces.has(workspaceId)) {
    shell.workspaces.create({
      id: workspaceId,
      name: `Workspace ${workspaceId}`,
      kind: "project",
    });
  }

  const taskSpecs =
    ctx.input.tasks ??
    (ctx.input.review
      ? [
          {
            title: "Prepare delivery review",
            assigneeId: ctx.input.review.openedBy,
            createdBy: ctx.input.review.openedBy,
          },
        ]
      : []);

  if (taskSpecs.length === 0) {
    return {
      kind: "failed",
      error: "At least one task assignment is required",
    };
  }

  // Ensure actors exist as team members when possible
  for (const spec of taskSpecs) {
    for (const actorId of [spec.createdBy, spec.assigneeId]) {
      if (!collaboration.team.hasMember(workspaceId, actorId)) {
        collaboration.team.addMember({
          workspaceId,
          actorId,
          role: actorId === spec.assigneeId ? "builder" : "operator",
        });
      }
    }
  }

  const taskIds: string[] = [];
  for (const spec of taskSpecs) {
    const task = collaboration.tasks.create({
      title: spec.title,
      workspaceId,
      createdBy: spec.createdBy,
      ...(spec.description !== undefined
        ? { description: spec.description }
        : {}),
      target: {
        kind: "project",
        id: ctx.projectId ?? ctx.input.projectId,
      },
    });
    collaboration.tasks.assign(task.id, spec.assigneeId, spec.createdBy);
    workQueue.enqueue({
      queueId: ctx.workQueueId,
      taskId: task.id,
      title: spec.title,
      assigneeId: spec.assigneeId,
    });
    taskIds.push(task.id);
  }

  ctx.taskIds = taskIds;
  return {
    kind: "ok",
    output: { taskIds },
  };
};
