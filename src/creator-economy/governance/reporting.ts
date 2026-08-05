import type { ModerationQueue } from "./moderation-queue.js";

export interface ReportRecord {
  readonly id: string;
  readonly reporterActorId: string;
  readonly targetKind: "listing" | "review" | "profile";
  readonly targetId: string;
  readonly reason: string;
  readonly createdAt: Date;
  readonly moderationId: string;
}

export interface ReportingService {
  report(input: {
    reporterActorId: string;
    targetKind: ReportRecord["targetKind"];
    targetId: string;
    reason: string;
  }): ReportRecord;
  list(): readonly ReportRecord[];
  clear(): void;
}

let seq = 0;

export function createReportingService(deps: {
  moderation: ModerationQueue;
}): ReportingService {
  const reports: ReportRecord[] = [];

  return {
    report(input) {
      seq += 1;
      const moderation = deps.moderation.enqueue({
        targetKind: "report",
        targetId: `report-target:${input.targetKind}:${input.targetId}`,
        reason: input.reason,
        reporterActorId: input.reporterActorId,
      });
      const record: ReportRecord = {
        id: `report-${seq}`,
        reporterActorId: input.reporterActorId,
        targetKind: input.targetKind,
        targetId: input.targetId,
        reason: input.reason.trim(),
        createdAt: new Date(),
        moderationId: moderation.id,
      };
      reports.push(Object.freeze(record));
      return record;
    },

    list() {
      return Object.freeze([...reports]);
    },

    clear() {
      reports.length = 0;
    },
  };
}
