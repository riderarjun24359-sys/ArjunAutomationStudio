import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export type DashboardWidgetId =
  | "recent"
  | "favorites"
  | "checklist"
  | "tips"
  | "learning"
  | "shortcuts";

export interface PersonalizedDashboard {
  readonly moduleId: typeof CEX_MODULE_IDS.personalizedDashboard;
  widgets(): readonly DashboardWidgetId[];
  setWidgets(order: readonly DashboardWidgetId[]): ExperienceAction;
  pin(widget: DashboardWidgetId): ExperienceAction;
  unpin(widget: DashboardWidgetId): ExperienceAction;
}

const DEFAULT: DashboardWidgetId[] = [
  "recent",
  "favorites",
  "checklist",
  "tips",
];

export function createPersonalizedDashboard(deps: {
  events: EventBus;
}): PersonalizedDashboard {
  let widgets: DashboardWidgetId[] = [...DEFAULT];

  return {
    moduleId: CEX_MODULE_IDS.personalizedDashboard,
    widgets() {
      return Object.freeze([...widgets]);
    },
    setWidgets(order) {
      widgets = [...order];
      deps.events.publish("creator-experience.dashboard.updated", {
        count: widgets.length,
      });
      return {
        id: "dash-set",
        kind: "set_preference",
        label: "Update dashboard layout",
        domain: "customization",
        sourceModule: CEX_MODULE_IDS.personalizedDashboard,
        estimatedClicksSaved: 3,
        createdAt: new Date(),
      };
    },
    pin(widget) {
      if (!widgets.includes(widget)) widgets = [widget, ...widgets];
      return this.setWidgets(widgets);
    },
    unpin(widget) {
      widgets = widgets.filter((w) => w !== widget);
      return this.setWidgets(widgets);
    },
  };
}
