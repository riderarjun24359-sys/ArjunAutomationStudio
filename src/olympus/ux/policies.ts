import type { ClickBudgetRule, DiscoverabilityRule, WorkflowSpeedHeuristic } from "../types.js";

/** 11. Remove unnecessary clicks — measurable click-budget rules */
export const CLICK_BUDGET_RULES: readonly ClickBudgetRule[] = Object.freeze([
  {
    id: "open-project",
    journey: "Home → Open Project",
    maxClicks: 2,
    description: "Open recent or searched project in ≤2 activations",
  },
  {
    id: "invoke-command",
    journey: "Any → Command Palette → Execute",
    maxClicks: 2,
    description: "Palette open + execute; prefer shortcut (0 clicks)",
  },
  {
    id: "export-deliverable",
    journey: "Project → Export",
    maxClicks: 3,
    description: "Enqueue export from project context in ≤3 steps",
  },
  {
    id: "switch-workspace",
    journey: "Active → Other workspace",
    maxClicks: 1,
    description: "Multi-workspace switch is a single activation",
  },
]);

export interface ClickBudgetPolicy {
  readonly rules: readonly ClickBudgetRule[];
  evaluate(journeyId: string, clicks: number): {
    readonly ok: boolean;
    readonly rule?: ClickBudgetRule;
    readonly overBy: number;
  };
}

export function createClickBudgetPolicy(): ClickBudgetPolicy {
  const byId = new Map(CLICK_BUDGET_RULES.map((r) => [r.id, r]));
  return {
    rules: CLICK_BUDGET_RULES,
    evaluate(journeyId, clicks) {
      const rule = byId.get(journeyId);
      if (!rule) {
        return { ok: false, overBy: 0 };
      }
      const overBy = Math.max(0, clicks - rule.maxClicks);
      return { ok: overBy === 0, rule, overBy };
    },
  };
}

/** 12. Improve workflow speed — action-count heuristics */
export const WORKFLOW_SPEED_HEURISTICS: readonly WorkflowSpeedHeuristic[] =
  Object.freeze([
    {
      id: "search-then-open",
      description: "Unified search → activate asset/nav/command",
      targetActions: 2,
    },
    {
      id: "shortcut-over-menu",
      description: "Prefer keyboard shortcut when bound",
      targetActions: 1,
    },
    {
      id: "batch-export",
      description: "Single enqueue for package export vs per-asset",
      targetActions: 1,
    },
  ]);

export interface WorkflowSpeedPolicy {
  readonly heuristics: readonly WorkflowSpeedHeuristic[];
  withinTarget(heuristicId: string, actions: number): boolean;
}

export function createWorkflowSpeedPolicy(): WorkflowSpeedPolicy {
  const byId = new Map(WORKFLOW_SPEED_HEURISTICS.map((h) => [h.id, h]));
  return {
    heuristics: WORKFLOW_SPEED_HEURISTICS,
    withinTarget(heuristicId, actions) {
      const h = byId.get(heuristicId);
      return h ? actions <= h.targetActions : false;
    },
  };
}

/** 13. Improve discoverability */
export const DISCOVERABILITY_RULES: readonly DiscoverabilityRule[] =
  Object.freeze([
    {
      id: "commands-have-keywords",
      surface: "command",
      requirement: "Primary commands register keywords for fuzzy search",
    },
    {
      id: "nav-nodes-labeled",
      surface: "navigation",
      requirement: "Every navigation node has a human label",
    },
    {
      id: "unified-search-covers-three",
      surface: "search",
      requirement: "Search facade covers command + navigation + asset",
    },
    {
      id: "shortcuts-listed",
      surface: "shortcut",
      requirement: "Bound shortcuts are enumerable for help surfaces",
    },
  ]);

export interface DiscoverabilityPolicy {
  readonly rules: readonly DiscoverabilityRule[];
}

export function createDiscoverabilityPolicy(): DiscoverabilityPolicy {
  return { rules: DISCOVERABILITY_RULES };
}
