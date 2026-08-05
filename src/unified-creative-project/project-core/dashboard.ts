import type { ProjectOverviewService } from "./overview.js";
import type { SharedCalendarService } from "./shared-calendar.js";
import type { SharedTimelineService } from "./shared-timeline.js";
import type {
  CalendarEvent,
  ProjectHealthSnapshot,
  CreativeWorkspaceKind,
} from "../types.js";
import type { ProjectHealthService } from "./project-health.js";

export interface UnifiedProjectDashboardView {
  readonly projectId: string;
  readonly overview: ReturnType<ProjectOverviewService["get"]>;
  readonly health: ProjectHealthSnapshot;
  readonly upcoming: readonly CalendarEvent[];
  readonly timelineCount: number;
  readonly attachedWorkspaces: readonly CreativeWorkspaceKind[];
}

export interface UnifiedProjectDashboard {
  render(
    projectId: string,
    attached: readonly CreativeWorkspaceKind[],
  ): UnifiedProjectDashboardView;
}

export function createUnifiedProjectDashboard(deps: {
  overview: ProjectOverviewService;
  health: ProjectHealthService;
  calendar: SharedCalendarService;
  timeline: SharedTimelineService;
}): UnifiedProjectDashboard {
  return {
    render(projectId, attached) {
      const overview = deps.overview.get(projectId, attached);
      const health = deps.health.evaluate(projectId);
      const upcoming = deps.calendar.upcoming(projectId, new Date(), 10);
      return {
        projectId,
        overview,
        health,
        upcoming,
        timelineCount: deps.timeline.list(projectId).length,
        attachedWorkspaces: Object.freeze([...attached]),
      };
    },
  };
}
