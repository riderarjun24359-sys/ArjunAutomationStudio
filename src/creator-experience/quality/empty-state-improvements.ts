import { CEX_MODULE_IDS, type EmptyStateSpec } from "../types.js";

export interface EmptyStateImprovements {
  readonly moduleId: typeof CEX_MODULE_IDS.emptyStates;
  forContext(context: string): EmptyStateSpec;
  catalog(): readonly EmptyStateSpec[];
}

const SPECS: readonly EmptyStateSpec[] = Object.freeze([
  {
    id: "empty-projects",
    context: "projects",
    headline: "No projects yet",
    guidance: "Start from a template or sample — zero setup maze.",
    primaryActionLabel: "Quick start",
    secondaryActionLabel: "Open sample",
  },
  {
    id: "empty-assets",
    context: "assets",
    headline: "No assets here",
    guidance: "Import media or let auto-organize place what you already have.",
    primaryActionLabel: "Import",
    secondaryActionLabel: "Auto-organize",
  },
  {
    id: "empty-timeline",
    context: "timeline",
    headline: "Timeline is ready",
    guidance: "Drop clips or apply a quick-start template to begin.",
    primaryActionLabel: "Apply template",
  },
  {
    id: "empty-favorites",
    context: "favorites",
    headline: "Pin what you use",
    guidance: "Favorites put frequent work one click away.",
    primaryActionLabel: "Browse recent",
  },
]);

export function createEmptyStateImprovements(): EmptyStateImprovements {
  return {
    moduleId: CEX_MODULE_IDS.emptyStates,
    forContext(context) {
      return (
        SPECS.find((s) => s.context === context) ?? {
          id: "empty-generic",
          context,
          headline: "Nothing here yet",
          guidance: "Use command search to find the next best action.",
          primaryActionLabel: "Search commands",
        }
      );
    },
    catalog() {
      return SPECS;
    },
  };
}
