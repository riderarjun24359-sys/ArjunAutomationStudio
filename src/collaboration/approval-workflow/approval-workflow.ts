import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ApprovalState, TargetRef } from "../types.js";

export interface ApprovalRecord {
  readonly id: string;
  readonly sessionId: string;
  readonly target: TargetRef;
  readonly state: ApprovalState;
  readonly submittedBy?: string;
  readonly decidedBy?: string;
  readonly decisionNote?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateApprovalInput {
  readonly id?: string;
  readonly sessionId: string;
  readonly target: TargetRef;
  readonly createdBy: string;
}

export interface ApprovalWorkflow {
  create(input: CreateApprovalInput): ApprovalRecord;
  submit(id: string, actorId: string): ApprovalRecord;
  startReview(id: string): ApprovalRecord;
  approve(id: string, actorId: string, note?: string): ApprovalRecord;
  reject(id: string, actorId: string, note?: string): ApprovalRecord;
  requestChanges(id: string, actorId: string, note?: string): ApprovalRecord;
  get(id: string): ApprovalRecord | undefined;
  listForSession(sessionId: string): readonly ApprovalRecord[];
  size(): number;
  clear(): void;
}

export interface ApprovalWorkflowDeps {
  readonly events: EventBus;
}

let seq = 0;

const TERMINAL: ReadonlySet<ApprovalState> = new Set(["approved", "rejected"]);

function assertTransition(
  from: ApprovalState,
  to: ApprovalState,
  action: string,
): void {
  const allowed: Record<ApprovalState, readonly ApprovalState[]> = {
    draft: ["submitted"],
    submitted: ["in_review", "approved", "rejected", "changes_requested"],
    in_review: ["approved", "rejected", "changes_requested"],
    changes_requested: ["submitted"],
    approved: [],
    rejected: [],
  };
  if (!allowed[from].includes(to)) {
    throw new Error(
      `Invalid approval transition ${from} → ${to} via ${action}`,
    );
  }
}

/**
 * Approval Workflow — submit/approve/reject/request-changes state machine.
 */
export function createApprovalWorkflow(
  deps: ApprovalWorkflowDeps,
): ApprovalWorkflow {
  const { events } = deps;
  const records = new Map<string, ApprovalRecord>();

  function require(id: string): ApprovalRecord {
    const r = records.get(id);
    if (!r) {
      throw new Error(`Unknown approval: ${id}`);
    }
    return r;
  }

  function transition(
    id: string,
    to: ApprovalState,
    action: string,
    extras: Partial<
      Pick<ApprovalRecord, "submittedBy" | "decidedBy" | "decisionNote">
    >,
  ): ApprovalRecord {
    const existing = require(id);
    if (TERMINAL.has(existing.state)) {
      throw new Error(`Approval ${id} is terminal (${existing.state})`);
    }
    assertTransition(existing.state, to, action);
    const next: ApprovalRecord = {
      ...existing,
      state: to,
      updatedAt: new Date(),
      ...(extras.submittedBy !== undefined
        ? { submittedBy: extras.submittedBy }
        : {}),
      ...(extras.decidedBy !== undefined
        ? { decidedBy: extras.decidedBy }
        : {}),
      ...(extras.decisionNote !== undefined
        ? { decisionNote: extras.decisionNote }
        : {}),
    };
    records.set(id, Object.freeze(next));
    const actorId = extras.decidedBy ?? extras.submittedBy;
    events.publish("collaboration.approval.transitioned", {
      approvalId: id,
      sessionId: existing.sessionId,
      from: existing.state,
      to,
      ...(actorId !== undefined ? { actorId } : {}),
    });
    return next;
  }

  return {
    create(input) {
      seq += 1;
      const id = input.id ?? `approval-${seq}`;
      if (records.has(id)) {
        throw new Error(`Approval already exists: ${id}`);
      }
      const now = new Date();
      const record: ApprovalRecord = {
        id,
        sessionId: input.sessionId,
        target: Object.freeze({ ...input.target }),
        state: "draft",
        createdAt: now,
        updatedAt: now,
      };
      records.set(id, Object.freeze(record));
      events.publish("collaboration.approval.created", {
        approvalId: id,
        sessionId: input.sessionId,
        createdBy: input.createdBy,
      });
      return record;
    },

    submit(id, actorId) {
      return transition(id, "submitted", "submit", { submittedBy: actorId });
    },

    startReview(id) {
      return transition(id, "in_review", "startReview", {});
    },

    approve(id, actorId, note) {
      const existing = require(id);
      if (existing.state === "draft") {
        throw new Error("Cannot approve from draft; submit first");
      }
      const toState =
        existing.state === "submitted" || existing.state === "in_review"
          ? "approved"
          : ("approved" as const);
      if (existing.state === "submitted") {
        // allow direct approve from submitted
      }
      return transition(id, toState, "approve", {
        decidedBy: actorId,
        ...(note !== undefined ? { decisionNote: note } : {}),
      });
    },

    reject(id, actorId, note) {
      const existing = require(id);
      if (existing.state === "draft" || existing.state === "changes_requested") {
        throw new Error(`Cannot reject from ${existing.state}`);
      }
      return transition(id, "rejected", "reject", {
        decidedBy: actorId,
        ...(note !== undefined ? { decisionNote: note } : {}),
      });
    },

    requestChanges(id, actorId, note) {
      const existing = require(id);
      if (existing.state === "draft" || existing.state === "changes_requested") {
        throw new Error(`Cannot request changes from ${existing.state}`);
      }
      return transition(id, "changes_requested", "requestChanges", {
        decidedBy: actorId,
        ...(note !== undefined ? { decisionNote: note } : {}),
      });
    },

    get(id) {
      return records.get(id);
    },

    listForSession(sessionId) {
      return Object.freeze(
        [...records.values()].filter((r) => r.sessionId === sessionId),
      );
    },

    size() {
      return records.size;
    },

    clear() {
      records.clear();
    },
  };
}
