import type { DeliverableService } from "./deliverables.js";
import type { MilestoneService } from "./milestones.js";
import type { HealthBand, ProjectHealthSnapshot } from "../types.js";

export type { ProjectHealthSnapshot };

export interface ProjectHealthService {
  evaluate(projectId: string): ProjectHealthSnapshot;
}

export function createProjectHealthService(deps: {
  milestones: MilestoneService;
  deliverables: DeliverableService;
}): ProjectHealthService {
  return {
    evaluate(projectId) {
      const milestones = deps.milestones.list(projectId);
      const deliverables = deps.deliverables.list(projectId);
      const blocked = milestones.filter((m) => m.status === "blocked").length;
      const open = milestones.filter(
        (m) => m.status === "planned" || m.status === "active",
      ).length;
      const inReview = deliverables.filter(
        (d) => d.status === "in_review",
      ).length;
      const approved = deliverables.filter(
        (d) => d.status === "approved" || d.status === "delivered",
      ).length;
      const totalDel = deliverables.length || 1;
      let score = 100;
      score -= blocked * 25;
      score -= inReview * 5;
      score += Math.min(20, (approved / totalDel) * 20);
      score = Math.max(0, Math.min(100, Math.round(score)));

      let band: HealthBand = "healthy";
      if (score < 40 || blocked > 0) band = "critical";
      else if (score < 60) band = "at_risk";
      else if (score < 80) band = "watch";

      const notes: string[] = [];
      if (blocked > 0) notes.push(`${blocked} blocked milestone(s)`);
      if (inReview > 0) notes.push(`${inReview} deliverable(s) in review`);
      if (open > 0) notes.push(`${open} open milestone(s)`);

      return {
        projectId,
        band,
        score,
        openMilestones: open,
        blockedMilestones: blocked,
        deliverablesInReview: inReview,
        deliverablesApproved: approved,
        notes: Object.freeze(notes),
      };
    },
  };
}
