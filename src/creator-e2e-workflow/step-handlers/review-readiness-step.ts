import type { StepHandler } from "./step-context.js";

/**
 * Step 7 — Review Readiness.
 * Opens review/approval (optional auto-approve) then gates on readiness.
 */
export const handleReviewReadiness: StepHandler = (ctx, deps) => {
  const { collaboration, reviewReadiness, shell } = deps;
  const workspaceId = ctx.workspaceId ?? ctx.input.workspaceId;
  const review = ctx.input.review;

  if (!workspaceId) {
    return {
      kind: "failed",
      error: "workspaceId is required for review readiness",
    };
  }

  if (!review) {
    return {
      kind: "failed",
      error: "review configuration is required for review readiness",
    };
  }

  if (shell && !shell.workspaces.has(workspaceId)) {
    shell.workspaces.create({
      id: workspaceId,
      name: `Workspace ${workspaceId}`,
      kind: "project",
    });
  }

  for (const [actorId, role] of [
    [review.openedBy, "builder"] as const,
    [review.reviewerId, "reviewer"] as const,
  ]) {
    if (!collaboration.team.hasMember(workspaceId, actorId)) {
      collaboration.team.addMember({ workspaceId, actorId, role });
    }
  }

  const target = {
    kind: "project" as const,
    id: ctx.projectId ?? ctx.input.projectId,
  };

  const session = collaboration.reviewSessions.open({
    title: `Delivery review for ${target.id}`,
    workspaceId,
    openedBy: review.openedBy,
    targets: [target],
    participants: [review.reviewerId],
  });
  ctx.reviewSessionId = session.id;

  const approval = collaboration.approvals.create({
    sessionId: session.id,
    target,
    createdBy: review.openedBy,
  });
  collaboration.approvals.submit(approval.id, review.openedBy);
  ctx.approvalId = approval.id;

  const autoApprove = review.autoApprove !== false;
  if (autoApprove) {
    collaboration.approvals.approve(
      approval.id,
      review.reviewerId,
      "Approved for delivery package",
    );
  }

  const requireApproval = ctx.input.requireApproval !== false;
  const result = reviewReadiness.check({
    validationOk: ctx.validationOk,
    reviewSessionId: ctx.reviewSessionId,
    approvalId: ctx.approvalId,
    requireApproval,
  });

  if (!result.ready) {
    return {
      kind: "blocked",
      reason: result.reasons.join("; "),
    };
  }

  return {
    kind: "ok",
    output: {
      ready: true,
      sessionId: session.id,
      approvalId: approval.id,
      approvalState: result.approvalState,
    },
  };
};
