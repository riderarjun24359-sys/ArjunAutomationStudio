import type { StepHandler } from "./step-context.js";

/** Step 9 — Export Package via Project & Asset Export Queue. */
export const handleExportPackage: StepHandler = (ctx, deps) => {
  if (!ctx.packageId) {
    return {
      kind: "failed",
      error: "Deliverable package has not been generated",
    };
  }

  const pkg = deps.packages.get(ctx.packageId);
  if (!pkg) {
    return {
      kind: "failed",
      error: `Package not found: ${ctx.packageId}`,
    };
  }

  const job = deps.foundation.exportQueue.enqueue({
    projectId: pkg.projectId,
    targetRef: `package:${pkg.id}`,
  });
  deps.foundation.exportQueue.start(job.id);
  deps.foundation.exportQueue.complete(job.id);

  ctx.exportJobId = job.id;
  return {
    kind: "ok",
    output: {
      exportJobId: job.id,
      targetRef: `package:${pkg.id}`,
      packageId: pkg.id,
    },
  };
};
