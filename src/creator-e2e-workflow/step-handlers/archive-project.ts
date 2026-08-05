import type { StepHandler } from "./step-context.js";

/** Step 10 — Archive Project via Archive System. */
export const handleArchiveProject: StepHandler = (ctx, deps) => {
  const projectId = ctx.projectId ?? ctx.input.projectId;

  if (!ctx.exportJobId) {
    return {
      kind: "failed",
      error: "Export must complete before archive",
    };
  }

  const record = deps.foundation.archive.archive({
    targetKind: "project",
    targetId: projectId,
    ...(ctx.input.archiveBy !== undefined
      ? { archivedBy: ctx.input.archiveBy }
      : ctx.input.ownerId !== undefined
        ? { archivedBy: ctx.input.ownerId }
        : {}),
    reason: "Creator e2e workflow complete",
  });

  ctx.archiveRecordId = record.id;
  return {
    kind: "ok",
    output: {
      archiveRecordId: record.id,
      projectId,
    },
  };
};
