import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { VerificationStatus } from "../types.js";
import type { CreatorProfileService } from "./creator-profile.js";

export interface VerificationRequest {
  readonly id: string;
  readonly creatorId: string;
  readonly evidenceNote: string;
  readonly status: VerificationStatus;
  readonly createdAt: Date;
  readonly decidedAt?: Date;
  readonly decisionNote?: string;
}

export interface CreatorVerificationService {
  submit(creatorId: string, evidenceNote: string): VerificationRequest;
  approve(requestId: string, note?: string): VerificationRequest;
  reject(requestId: string, note?: string): VerificationRequest;
  list(status?: VerificationStatus): readonly VerificationRequest[];
  clear(): void;
}

let seq = 0;

export function createCreatorVerificationService(deps: {
  events: EventBus;
  profiles: CreatorProfileService;
}): CreatorVerificationService {
  const requests = new Map<string, VerificationRequest>();

  return {
    submit(creatorId, evidenceNote) {
      if (!deps.profiles.get(creatorId)) {
        throw new Error(`Unknown creator: ${creatorId}`);
      }
      seq += 1;
      const id = `verreq-${seq}`;
      const record: VerificationRequest = {
        id,
        creatorId,
        evidenceNote: evidenceNote.trim(),
        status: "pending",
        createdAt: new Date(),
      };
      requests.set(id, Object.freeze(record));
      deps.profiles.setVerification(creatorId, "pending");
      deps.events.publish("creator-economy.verification.submitted", {
        creatorId,
        requestId: id,
      });
      return record;
    },

    approve(requestId, note) {
      const existing = requests.get(requestId);
      if (!existing) throw new Error(`Unknown verification request: ${requestId}`);
      if (existing.status !== "pending") {
        throw new Error("Verification request is not pending");
      }
      const next: VerificationRequest = Object.freeze({
        ...existing,
        status: "verified",
        decidedAt: new Date(),
        ...(note !== undefined ? { decisionNote: note } : {}),
      });
      requests.set(requestId, next);
      deps.profiles.setVerification(existing.creatorId, "verified");
      return next;
    },

    reject(requestId, note) {
      const existing = requests.get(requestId);
      if (!existing) throw new Error(`Unknown verification request: ${requestId}`);
      if (existing.status !== "pending") {
        throw new Error("Verification request is not pending");
      }
      const next: VerificationRequest = Object.freeze({
        ...existing,
        status: "rejected",
        decidedAt: new Date(),
        ...(note !== undefined ? { decisionNote: note } : {}),
      });
      requests.set(requestId, next);
      deps.profiles.setVerification(existing.creatorId, "rejected");
      return next;
    },

    list(status) {
      let items = [...requests.values()];
      if (status) items = items.filter((r) => r.status === status);
      return Object.freeze(items);
    },

    clear() {
      requests.clear();
    },
  };
}
