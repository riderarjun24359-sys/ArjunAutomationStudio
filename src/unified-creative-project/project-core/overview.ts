import type { ProjectAssetFoundation } from "../../project-asset-foundation/foundation.js";
import type { DeliverableService } from "./deliverables.js";
import type { MilestoneService } from "./milestones.js";
import type { ProjectHealthService } from "./project-health.js";
import type { CreativeWorkspaceKind } from "../types.js";

export interface ProjectOverviewSnapshot {
  readonly projectId: string;
  readonly name: string;
  readonly status: string;
  readonly assetCount: number;
  readonly milestoneCount: number;
  readonly deliverableCount: number;
  readonly healthBand: string;
  readonly healthScore: number;
  readonly attachedWorkspaces: readonly CreativeWorkspaceKind[];
}

export interface ProjectOverviewService {
  get(
    projectId: string,
    attached: readonly CreativeWorkspaceKind[],
  ): ProjectOverviewSnapshot;
}

export function createProjectOverviewService(deps: {
  foundation: ProjectAssetFoundation;
  milestones: MilestoneService;
  deliverables: DeliverableService;
  health: ProjectHealthService;
}): ProjectOverviewService {
  return {
    get(projectId, attached) {
      const project = deps.foundation.projects.get(projectId);
      if (!project) {
        throw new Error(`Project not found: ${projectId}`);
      }
      const assets = deps.foundation.assets.list({ projectId });
      const health = deps.health.evaluate(projectId);
      return {
        projectId,
        name: project.name,
        status: project.status,
        assetCount: assets.length,
        milestoneCount: deps.milestones.list(projectId).length,
        deliverableCount: deps.deliverables.list(projectId).length,
        healthBand: health.band,
        healthScore: health.score,
        attachedWorkspaces: Object.freeze([...attached]),
      };
    },
  };
}
