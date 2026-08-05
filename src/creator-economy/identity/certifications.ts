import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { CreatorProfileService } from "./creator-profile.js";

export interface CertificationRecord {
  readonly id: string;
  readonly creatorId: string;
  readonly code: string;
  readonly title: string;
  readonly issuedAt: Date;
  readonly expiresAt?: Date;
}

export interface CertificationService {
  issue(input: {
    id?: string;
    creatorId: string;
    code: string;
    title: string;
    expiresAt?: Date;
  }): CertificationRecord;
  list(creatorId: string): readonly CertificationRecord[];
  has(creatorId: string, code: string): boolean;
  clear(): void;
}

let seq = 0;

export function createCertificationService(deps: {
  events: EventBus;
  profiles: CreatorProfileService;
}): CertificationService {
  const items = new Map<string, CertificationRecord>();

  return {
    issue(input) {
      if (!deps.profiles.get(input.creatorId)) {
        throw new Error(`Unknown creator: ${input.creatorId}`);
      }
      seq += 1;
      const id = input.id ?? `cert-${seq}`;
      const record: CertificationRecord = {
        id,
        creatorId: input.creatorId,
        code: input.code.trim().toLowerCase(),
        title: input.title.trim(),
        issuedAt: new Date(),
        ...(input.expiresAt !== undefined ? { expiresAt: input.expiresAt } : {}),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("creator-economy.certification.issued", {
        creatorId: input.creatorId,
        certificationId: id,
        code: record.code,
      });
      return record;
    },

    list(creatorId) {
      return Object.freeze(
        [...items.values()].filter((c) => c.creatorId === creatorId),
      );
    },

    has(creatorId, code) {
      const c = code.trim().toLowerCase();
      return this.list(creatorId).some((x) => x.code === c);
    },

    clear() {
      items.clear();
    },
  };
}
