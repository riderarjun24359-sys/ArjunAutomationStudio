import type { CollaborationFoundation } from "../../collaboration/collaboration-foundation.js";
import type { ApprovalRecord } from "../../collaboration/approval-workflow/approval-workflow.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";

export interface ApprovalCenter {
  submit(input: {
    id?: string;
    sessionId: string;
    targetId: string;
    createdBy: string;
  }): ApprovalRecord;
  approve(id: string, actorId: string, note?: string): ApprovalRecord;
  reject(id: string, actorId: string, note?: string): ApprovalRecord;
  requestChanges(id: string, actorId: string, note?: string): ApprovalRecord;
  listForSession(sessionId: string): readonly ApprovalRecord[];
  pendingCount(): number;
}

export function createApprovalCenter(deps: {
  collaboration: CollaborationFoundation;
  context: SharedProjectContext;
}): ApprovalCenter {
  return {
    submit(input) {
      if (!deps.context.get()) throw new Error("No project context");
      const record = deps.collaboration.approvals.create({
        ...(input.id !== undefined ? { id: input.id } : {}),
        sessionId: input.sessionId,
        target: { kind: "asset", id: input.targetId },
        createdBy: input.createdBy,
      });
      return deps.collaboration.approvals.submit(record.id, input.createdBy);
    },

    approve(id, actorId, note) {
      deps.collaboration.approvals.startReview(id);
      return deps.collaboration.approvals.approve(id, actorId, note);
    },

    reject(id, actorId, note) {
      deps.collaboration.approvals.startReview(id);
      return deps.collaboration.approvals.reject(id, actorId, note);
    },

    requestChanges(id, actorId, note) {
      deps.collaboration.approvals.startReview(id);
      return deps.collaboration.approvals.requestChanges(id, actorId, note);
    },

    listForSession(sessionId) {
      return deps.collaboration.approvals.listForSession(sessionId);
    },

    pendingCount() {
      // Approvals API is session-scoped; count submitted/in_review across known sessions via review list
      const sessions = deps.collaboration.reviewSessions.list();
      let count = 0;
      for (const s of sessions) {
        for (const a of deps.collaboration.approvals.listForSession(s.id)) {
          if (a.state === "submitted" || a.state === "in_review") count += 1;
        }
      }
      return count;
    },
  };
}
