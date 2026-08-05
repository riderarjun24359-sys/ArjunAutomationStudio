import type { CollaborationFoundation } from "../../collaboration/collaboration-foundation.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";
import type { AssetUsageTracking } from "../shared-assets/usage-tracking.js";

export interface ActivityDashboardView {
  readonly projectId: string;
  readonly recentActivityCount: number;
  readonly taskCount: number;
  readonly reviewCount: number;
  readonly assetUseCount: number;
  readonly recentKinds: readonly string[];
}

export interface ActivityDashboard {
  render(): ActivityDashboardView;
}

export function createActivityDashboard(deps: {
  collaboration: CollaborationFoundation;
  context: SharedProjectContext;
  usage: AssetUsageTracking;
  collabWorkspaceId: () => string;
}): ActivityDashboard {
  return {
    render() {
      const ctx = deps.context.get();
      if (!ctx) {
        throw new Error("No project context");
      }
      const activity = deps.collaboration.activity.list({
        workspaceId: deps.collabWorkspaceId(),
        limit: 50,
      });
      const tasks = deps.collaboration.tasks.list({
        workspaceId: deps.collabWorkspaceId(),
      });
      const reviews = deps.collaboration.reviewSessions.list({
        workspaceId: deps.collabWorkspaceId(),
      });
      const uses = deps.usage.listForProject(ctx.projectId);
      const kinds = [...new Set(activity.map((a) => a.type))].slice(0, 10);
      return {
        projectId: ctx.projectId,
        recentActivityCount: activity.length,
        taskCount: tasks.length,
        reviewCount: reviews.length,
        assetUseCount: uses.length,
        recentKinds: Object.freeze(kinds),
      };
    },
  };
}
