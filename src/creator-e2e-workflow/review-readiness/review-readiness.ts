import type { CollaborationFoundation } from "../../collaboration/collaboration-foundation.js";
import type { ReviewReadinessResult } from "../types.js";

export interface ReviewReadinessCheckInput {
  readonly validationOk: boolean;
  readonly reviewSessionId?: string;
  readonly approvalId?: string;
  /** When false, approval is not required (default true when review configured). */
  readonly requireApproval?: boolean;
}

export interface ReviewReadiness {
  check(input: ReviewReadinessCheckInput): ReviewReadinessResult;
}

/**
 * Review Readiness — gates deliverable generation on validation + approval.
 */
export function createReviewReadiness(deps: {
  collaboration: CollaborationFoundation;
}): ReviewReadiness {
  const { collaboration } = deps;

  return {
    check(input) {
      const reasons: string[] = [];

      if (!input.validationOk) {
        reasons.push("Media validation has not passed");
      }

      const requireApproval = input.requireApproval !== false;
      let approvalState: string | undefined;

      if (requireApproval) {
        if (!input.approvalId) {
          reasons.push("No approval record for review");
        } else {
          const approval = collaboration.approvals.get(input.approvalId);
          if (!approval) {
            reasons.push(`Approval not found: ${input.approvalId}`);
          } else {
            approvalState = approval.state;
            if (approval.state !== "approved") {
              reasons.push(
                `Approval is not approved (state=${approval.state})`,
              );
            }
          }
        }

        if (input.reviewSessionId) {
          const session = collaboration.reviewSessions.get(
            input.reviewSessionId,
          );
          if (!session) {
            reasons.push(`Review session not found: ${input.reviewSessionId}`);
          }
        }
      }

      return Object.freeze({
        ready: reasons.length === 0,
        reasons: Object.freeze(reasons),
        validationOk: input.validationOk,
        ...(approvalState !== undefined ? { approvalState } : {}),
        ...(input.reviewSessionId !== undefined
          ? { sessionId: input.reviewSessionId }
          : {}),
        ...(input.approvalId !== undefined
          ? { approvalId: input.approvalId }
          : {}),
      });
    },
  };
}
