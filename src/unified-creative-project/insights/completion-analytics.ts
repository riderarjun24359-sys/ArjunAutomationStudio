import type { ProjectHealthService } from "../project-core/project-health.js";
import type { TimelineProgressService } from "./timeline-progress.js";
import type { ResourceUsageService } from "./resource-usage.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";
import type { GlobalTaskBoard } from "../workflow/global-task-board.js";

export interface CompletionAnalyticsSnapshot {
  readonly projectId: string;
  readonly healthScore: number;
  readonly overallProgress: number;
  readonly tasksCompleted: number;
  readonly tasksTotal: number;
  readonly assetCount: number;
  readonly completionRate: number;
}

export interface CompletionAnalytics {
  snapshot(): CompletionAnalyticsSnapshot;
}

export function createCompletionAnalytics(deps: {
  context: SharedProjectContext;
  health: ProjectHealthService;
  progress: TimelineProgressService;
  resources: ResourceUsageService;
  tasks: GlobalTaskBoard;
}): CompletionAnalytics {
  return {
    snapshot() {
      const ctx = deps.context.get();
      if (!ctx) throw new Error("No project context");
      const health = deps.health.evaluate(ctx.projectId);
      const progress = deps.progress.snapshot();
      const resources = deps.resources.snapshot();
      const tasks = deps.tasks.list();
      const completed = tasks.filter((t) => t.status === "completed").length;
      const completionRate =
        tasks.length === 0
          ? progress.overallProgress
          : Math.round(
              (completed / tasks.length) * 50 + progress.overallProgress * 0.5,
            );
      return {
        projectId: ctx.projectId,
        healthScore: health.score,
        overallProgress: progress.overallProgress,
        tasksCompleted: completed,
        tasksTotal: tasks.length,
        assetCount: resources.assetCount,
        completionRate: Math.min(100, completionRate),
      };
    },
  };
}
