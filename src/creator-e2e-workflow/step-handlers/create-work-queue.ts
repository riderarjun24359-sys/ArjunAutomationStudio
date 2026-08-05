import type { StepHandler } from "./step-context.js";

/** Step 5 — Create Work Queue (lightweight Sprint 17 module). */
export const handleCreateWorkQueue: StepHandler = (ctx, deps) => {
  const projectId = ctx.projectId ?? ctx.input.projectId;
  const queue = deps.workQueue.create({
    projectId,
    runId: ctx.runId,
  });
  ctx.workQueueId = queue.id;
  return {
    kind: "ok",
    output: { workQueueId: queue.id },
  };
};
