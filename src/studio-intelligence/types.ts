/**
 * Studio Intelligence Layer (SIL) — Phase X.2 types.
 * Deterministic / rule-based / heuristic intelligence only.
 * No LLM prompts, no cloud AI, no mandatory assistance.
 */

export type SilLifecycle = "created" | "booted" | "shutdown";

export const SIL_VERSION = "0.5.1";

/** Feature flag for Phase X.2 Studio Intelligence Layer */
export const SIL_PHASE_FLAG = "studio-intelligence.phase.x2" as const;

/** Alias preferred in docs */
export const SIL_RELEASE_FLAG = SIL_PHASE_FLAG;

export const SIL_SERVICE_IDS = {
  foundation: "studio-intelligence.layer",
  suggestions: "studio-intelligence.suggestions",
  policy: "studio-intelligence.policy",
  a11y: "studio-intelligence.a11y",
  readiness: "studio-intelligence.readiness",
} as const;

export type SuggestionCategory =
  | "project"
  | "asset"
  | "workspace"
  | "productivity"
  | "quality"
  | "creator";

export type SuggestionPriority = "low" | "medium" | "high" | "critical";

export type SuggestionStatus = "active" | "dismissed";

/**
 * Headless accessibility metadata for suggestions.
 * Consumers may surface these in UI; SIL never forces presentation.
 */
export interface SuggestionA11yMeta {
  readonly ariaLabel: string;
  readonly polite: boolean;
  readonly role: "status" | "note";
  readonly dismissLabel: string;
}

/**
 * Contextual, non-blocking assistance unit.
 * Always dismissible; never replaces human creativity.
 */
export interface Suggestion {
  readonly id: string;
  readonly category: SuggestionCategory;
  readonly sourceModule: string;
  readonly priority: SuggestionPriority;
  readonly title: string;
  readonly message: string;
  /** Always true — encoded by IntelligencePolicy */
  readonly dismissible: true;
  /** Always false — SIL never interrupts or blocks work */
  readonly blocking: false;
  readonly status: SuggestionStatus;
  readonly createdAt: Date;
  readonly dismissedAt?: Date;
  readonly a11y: SuggestionA11yMeta;
  readonly tags: readonly string[];
  readonly relatedEntityIds: readonly string[];
}

export interface SuggestionDraft {
  readonly id?: string;
  readonly category: SuggestionCategory;
  readonly sourceModule: string;
  readonly priority: SuggestionPriority;
  readonly title: string;
  readonly message: string;
  readonly tags?: readonly string[];
  readonly relatedEntityIds?: readonly string[];
  readonly a11y?: Partial<SuggestionA11yMeta>;
}

/**
 * SIL principles — encoded in design, code, and docs.
 * Human always has final control.
 */
export interface IntelligencePolicy {
  readonly neverInterruptUsers: true;
  readonly neverReplaceHumanCreativity: true;
  readonly contextualAssistanceOnly: true;
  readonly everySuggestionDismissible: true;
  readonly noMandatoryAi: true;
  readonly humanFinalControl: true;
  readonly allowCloudAi: false;
  readonly allowLlmPrompts: false;
  assertSuggestion(suggestion: Suggestion): void;
  isAssistanceOptional(): true;
  describe(): readonly string[];
}

export type WorkspaceKindHint = "video" | "audio" | "design" | "unknown";

/** Snapshot fed to deterministic analyzers (no remote I/O). */
export interface SilProjectSnapshot {
  readonly projectId: string;
  readonly name: string;
  readonly deadlineAt?: Date;
  readonly now?: Date;
  readonly milestonesTotal: number;
  readonly milestonesCompleted: number;
  readonly deliverablesTotal: number;
  readonly deliverablesReady: number;
  readonly tasksOpen: number;
  readonly tasksCompleted: number;
  readonly pendingReviews: number;
  readonly completedReviews: number;
  readonly exportJobsQueued: number;
  readonly exportJobsCompleted: number;
  readonly workspacesActive: readonly WorkspaceKindHint[];
  readonly healthScore?: number;
}

export interface SilAssetRecord {
  readonly id: string;
  readonly name: string;
  readonly kind: string;
  readonly contentHash?: string;
  readonly folderPath?: string;
  readonly brandTokenRefs?: readonly string[];
  readonly missing?: boolean;
  readonly tags?: readonly string[];
  readonly usedInWorkspaces?: readonly WorkspaceKindHint[];
}

export interface SilActivityRecord {
  readonly action: string;
  readonly count: number;
  readonly workspaceKind?: WorkspaceKindHint;
}

export interface SilCreatorSnapshot {
  readonly creatorId: string;
  readonly handle?: string;
  readonly portfolioItemCount: number;
  readonly publishedListings: number;
  readonly certifications: readonly string[];
  readonly level?: string;
  readonly skills: readonly string[];
}

/** Input context for a full SIL analyze pass */
export interface SilAnalyzeContext {
  readonly project?: SilProjectSnapshot;
  readonly assets?: readonly SilAssetRecord[];
  readonly activities?: readonly SilActivityRecord[];
  readonly creator?: SilCreatorSnapshot;
  readonly brandTokens?: readonly string[];
  readonly namingPattern?: RegExp;
  readonly activeWorkspace?: WorkspaceKindHint;
}

export interface SilAnalyzeResult {
  readonly suggestions: readonly Suggestion[];
  readonly analyzedAt: Date;
  readonly moduleIds: readonly string[];
}

export const SIL_MODULE_IDS = {
  projectHealth: "sil.project.health-engine",
  deadlineRisk: "sil.project.deadline-risk",
  workflowProgress: "sil.project.workflow-progress",
  deliverableReadiness: "sil.project.deliverable-readiness",
  projectRecommendations: "sil.project.recommendations",
  duplicateAssets: "sil.asset.duplicate-detection",
  missingAssets: "sil.asset.missing-detection",
  brandConsistency: "sil.asset.brand-consistency",
  assetOrganization: "sil.asset.organization",
  smartCollections: "sil.asset.smart-collections",
  videoWorkflow: "sil.workspace.video-assistant",
  audioWorkflow: "sil.workspace.audio-assistant",
  designWorkflow: "sil.workspace.design-assistant",
  crossWorkspace: "sil.workspace.cross-suggestions",
  performanceAdvisor: "sil.workspace.performance-advisor",
  repetitiveTasks: "sil.productivity.repetitive-tasks",
  workflowTemplates: "sil.productivity.workflow-templates",
  oneClickAutomation: "sil.productivity.one-click-automation",
  smartShortcuts: "sil.productivity.smart-shortcuts",
  timeSaving: "sil.productivity.time-saving",
  exportReadiness: "sil.quality.export-readiness",
  missingReview: "sil.quality.missing-review",
  accessibilitySuggestions: "sil.quality.accessibility",
  namingConvention: "sil.quality.naming-convention",
  deliveryChecklist: "sil.quality.delivery-checklist",
  portfolioSuggestions: "sil.creator.portfolio",
  marketplaceReadiness: "sil.creator.marketplace-readiness",
  certificationRecommendations: "sil.creator.certifications",
  skillGrowth: "sil.creator.skill-growth",
  creatorProgress: "sil.creator.progress-dashboard",
} as const;

export type SilModuleId = (typeof SIL_MODULE_IDS)[keyof typeof SIL_MODULE_IDS];
