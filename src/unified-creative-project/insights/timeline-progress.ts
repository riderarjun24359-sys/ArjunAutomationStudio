import type { MilestoneService } from "../project-core/milestones.js";
import type { DeliverableService } from "../project-core/deliverables.js";
import type { SharedTimelineService } from "../project-core/shared-timeline.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";

export interface TimelineProgressSnapshot {
  readonly projectId: string;
  readonly milestoneProgress: number;
  readonly deliverableProgress: number;
  readonly overallProgress: number;
  readonly completedMilestones: number;
  readonly totalMilestones: number;
  readonly completedDeliverables: number;
  readonly totalDeliverables: number;
  readonly timelineEvents: number;
}

export interface TimelineProgressService {
  snapshot(): TimelineProgressSnapshot;
}

export function createTimelineProgressService(deps: {
  context: SharedProjectContext;
  milestones: MilestoneService;
  deliverables: DeliverableService;
  timeline: SharedTimelineService;
}): TimelineProgressService {
  return {
    snapshot() {
      const ctx = deps.context.get();
      if (!ctx) throw new Error("No project context");
      const milestones = deps.milestones.list(ctx.projectId);
      const deliverables = deps.deliverables.list(ctx.projectId);
      const doneMs = milestones.filter((m) => m.status === "done").length;
      const doneDel = deliverables.filter(
        (d) => d.status === "approved" || d.status === "delivered",
      ).length;
      const msProg =
        milestones.length === 0
          ? 0
          : Math.round((doneMs / milestones.length) * 100);
      const delProg =
        deliverables.length === 0
          ? 0
          : Math.round((doneDel / deliverables.length) * 100);
      const overall = Math.round((msProg + delProg) / 2);
      return {
        projectId: ctx.projectId,
        milestoneProgress: msProg,
        deliverableProgress: delProg,
        overallProgress: overall,
        completedMilestones: doneMs,
        totalMilestones: milestones.length,
        completedDeliverables: doneDel,
        totalDeliverables: deliverables.length,
        timelineEvents: deps.timeline.list(ctx.projectId).length,
      };
    },
  };
}
