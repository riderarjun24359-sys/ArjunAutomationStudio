import type { StepHandler } from "./step-context.js";

/** Step 8 — Generate Deliverable Package (logical manifest). */
export const handleGenerateDeliverable: StepHandler = (ctx, deps) => {
  const projectId = ctx.projectId ?? ctx.input.projectId;

  if (!ctx.validationOk) {
    return {
      kind: "blocked",
      reason: "Cannot generate deliverable while media validation failed",
    };
  }

  const readiness = deps.reviewReadiness.check({
    validationOk: ctx.validationOk,
    ...(ctx.reviewSessionId !== undefined
      ? { reviewSessionId: ctx.reviewSessionId }
      : {}),
    ...(ctx.approvalId !== undefined ? { approvalId: ctx.approvalId } : {}),
    requireApproval: ctx.input.requireApproval !== false,
  });

  if (!readiness.ready) {
    return {
      kind: "blocked",
      reason: readiness.reasons.join("; "),
    };
  }

  const pkg = deps.packages.generate({
    projectId,
    runId: ctx.runId,
    mediaIds: ctx.mediaIds,
    validationResults: ctx.validationResults,
    ready: true,
    ...(ctx.reviewSessionId !== undefined
      ? { reviewSessionId: ctx.reviewSessionId }
      : {}),
    ...(ctx.approvalId !== undefined ? { approvalId: ctx.approvalId } : {}),
  });

  ctx.packageId = pkg.id;
  return {
    kind: "ok",
    output: {
      packageId: pkg.id,
      assetCount: pkg.assets.length,
      mediaCount: pkg.media.length,
    },
  };
};
