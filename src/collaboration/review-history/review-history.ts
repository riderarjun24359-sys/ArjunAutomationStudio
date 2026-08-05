import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ApprovalState, TargetRef } from "../types.js";

export interface ReviewHistoryEntry {
  readonly id: string;
  readonly sessionId: string;
  readonly approvalId?: string;
  readonly target?: TargetRef;
  readonly decision: ApprovalState | "session_opened" | "session_closed";
  readonly actorId?: string;
  readonly note?: string;
  readonly recordedAt: Date;
}

export interface RecordHistoryInput {
  readonly id?: string;
  readonly sessionId: string;
  readonly approvalId?: string;
  readonly target?: TargetRef;
  readonly decision: ReviewHistoryEntry["decision"];
  readonly actorId?: string;
  readonly note?: string;
}

export interface ReviewHistory {
  record(input: RecordHistoryInput): ReviewHistoryEntry;
  listForSession(sessionId: string): readonly ReviewHistoryEntry[];
  list(filter?: {
    sessionId?: string;
    actorId?: string;
    decision?: ReviewHistoryEntry["decision"];
  }): readonly ReviewHistoryEntry[];
  size(): number;
  clear(): void;
}

export interface ReviewHistoryDeps {
  readonly events: EventBus;
}

let seq = 0;

/**
 * Review History — historical record of review session decisions.
 */
export function createReviewHistory(deps: ReviewHistoryDeps): ReviewHistory {
  const { events } = deps;
  const entries: ReviewHistoryEntry[] = [];

  return {
    record(input) {
      seq += 1;
      const id = input.id ?? `review-history-${seq}`;
      const entry: ReviewHistoryEntry = {
        id,
        sessionId: input.sessionId,
        decision: input.decision,
        recordedAt: new Date(),
        ...(input.approvalId !== undefined
          ? { approvalId: input.approvalId }
          : {}),
        ...(input.target !== undefined
          ? { target: Object.freeze({ ...input.target }) }
          : {}),
        ...(input.actorId !== undefined ? { actorId: input.actorId } : {}),
        ...(input.note !== undefined ? { note: input.note } : {}),
      };
      entries.push(Object.freeze(entry));
      events.publish("collaboration.review-history.recorded", {
        historyId: id,
        sessionId: input.sessionId,
        decision: input.decision,
      });
      return entry;
    },

    listForSession(sessionId) {
      return Object.freeze(
        entries.filter((e) => e.sessionId === sessionId),
      );
    },

    list(filter) {
      let result = [...entries];
      if (filter?.sessionId !== undefined) {
        result = result.filter((e) => e.sessionId === filter.sessionId);
      }
      if (filter?.actorId !== undefined) {
        result = result.filter((e) => e.actorId === filter.actorId);
      }
      if (filter?.decision !== undefined) {
        result = result.filter((e) => e.decision === filter.decision);
      }
      return Object.freeze(result);
    },

    size() {
      return entries.length;
    },

    clear() {
      entries.length = 0;
    },
  };
}
