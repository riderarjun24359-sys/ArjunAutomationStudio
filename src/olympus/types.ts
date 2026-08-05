/**
 * Project Olympus (Sprint X.4) — Product Excellence / Studio Unification types.
 * Composition + audits + adapters. No new engines, no UI framework.
 */

export type OlympusLifecycle = "created" | "booted" | "shutdown";

export const OLYMPUS_VERSION = "0.5.3";

/** Feature flag for Sprint X.4 Project Olympus */
export const OLYMPUS_PHASE_FLAG = "olympus.sprint.x4" as const;

/** Alias preferred in docs */
export const OLYMPUS_RELEASE_FLAG = OLYMPUS_PHASE_FLAG;

export const OLYMPUS_SERVICE_IDS = {
  foundation: "olympus.project",
  unification: "olympus.unification",
  audits: "olympus.audits",
  performance: "olympus.performance",
  a11y: "olympus.a11y",
  readiness: "olympus.readiness",
} as const;

/** Canonical improvement ids 1–30 */
export const OLYMPUS_IMPROVEMENT_IDS = [
  "unified-navigation",
  "unified-search",
  "unified-command-palette",
  "unified-notifications",
  "unified-preferences",
  "unified-theme",
  "unified-shortcuts",
  "unified-assets",
  "unified-projects",
  "unified-export",
  "ux-click-budget",
  "ux-workflow-speed",
  "ux-discoverability",
  "ux-onboarding",
  "ux-accessibility",
  "perf-startup",
  "perf-memory",
  "perf-background",
  "perf-large-project",
  "perf-workspace-switch",
  "audit-visual-consistency",
  "audit-motion-consistency",
  "audit-component-consistency",
  "audit-documentation",
  "audit-error-handling",
  "audit-e2e-creator-journey",
  "audit-agency-workflow",
  "audit-enterprise-workflow",
  "audit-marketplace-workflow",
  "audit-sil-workflow",
] as const;

export type OlympusImprovementId = (typeof OLYMPUS_IMPROVEMENT_IDS)[number];

export type AuditSeverity = "info" | "warning" | "error";

export interface AuditFinding {
  readonly code: string;
  readonly message: string;
  readonly severity: AuditSeverity;
  readonly improvementId?: OlympusImprovementId;
  readonly path?: string;
}

export interface AuditReport {
  readonly id: OlympusImprovementId;
  readonly name: string;
  readonly passed: boolean;
  readonly findings: readonly AuditFinding[];
  readonly checkedAt: Date;
}

export interface UnificationIdentityReport {
  readonly singleNavigationRegistry: boolean;
  readonly singleCommandRegistry: boolean;
  readonly singleNotificationCenter: boolean;
  readonly singlePreferencesSystem: boolean;
  readonly singleThemeManager: boolean;
  readonly singleShortcutEngine: boolean;
  readonly duplicateSurfaces: readonly string[];
}

export interface PerformanceBudget {
  readonly id: string;
  readonly description: string;
  /** Max allowed milliseconds (deterministic budget) */
  readonly maxMs: number;
}

export interface PerformanceSample {
  readonly budgetId: string;
  readonly elapsedMs: number;
  readonly withinBudget: boolean;
  readonly sampledAt: Date;
}

export interface ClickBudgetRule {
  readonly id: string;
  readonly journey: string;
  readonly maxClicks: number;
  readonly description: string;
}

export interface WorkflowSpeedHeuristic {
  readonly id: string;
  readonly description: string;
  /** Target action count for common path */
  readonly targetActions: number;
}

export interface DiscoverabilityRule {
  readonly id: string;
  readonly surface: "command" | "navigation" | "search" | "shortcut";
  readonly requirement: string;
}
