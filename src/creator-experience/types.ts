/**
 * Creator Experience Excellence — Sprint X.3 types.
 * Headless orchestration for effortless creator workflows.
 * Aligns with SIL: non-blocking, dismissible tips, never interrupt.
 * No editing engines, no marketplace expansion, no React UI.
 */

export type CexLifecycle = "created" | "booted" | "shutdown";

export const CEX_VERSION = "0.5.2";

/** Feature flag for Sprint X.3 Creator Experience Excellence */
export const CEX_SPRINT_FLAG = "creator-experience.sprint.x3" as const;

export const CEX_SERVICE_IDS = {
  foundation: "creator-experience.layer",
  tips: "creator-experience.tips",
  policy: "creator-experience.policy",
  a11y: "creator-experience.a11y",
  readiness: "creator-experience.readiness",
} as const;

export type ExperienceDomain =
  | "onboarding"
  | "productivity"
  | "workflow"
  | "help"
  | "quality"
  | "customization";

export type ExperienceActionKind =
  | "navigate"
  | "open_tour"
  | "start_tutorial"
  | "apply_template"
  | "open_recent"
  | "toggle_favorite"
  | "switch_workspace"
  | "run_command"
  | "setup_project"
  | "organize_assets"
  | "advance_checklist"
  | "wizard_step"
  | "show_tip"
  | "dismiss_tip"
  | "open_help"
  | "apply_preset"
  | "set_preference"
  | "recover_error"
  | "acknowledge_success";

/**
 * Intentional creator action — reduces clicks by encoding one-step outcomes.
 */
export interface ExperienceAction {
  readonly id: string;
  readonly kind: ExperienceActionKind;
  readonly label: string;
  readonly domain: ExperienceDomain;
  readonly sourceModule: string;
  readonly payload?: Readonly<Record<string, unknown>>;
  readonly estimatedClicksSaved: number;
  readonly createdAt: Date;
}

export type TipStatus = "active" | "dismissed";

export interface TipA11yMeta {
  readonly ariaLabel: string;
  readonly polite: boolean;
  readonly role: "status" | "note";
  readonly dismissLabel: string;
}

/**
 * Contextual tip — always dismissible, never blocking (SIL-aligned).
 */
export interface Tip {
  readonly id: string;
  readonly domain: ExperienceDomain;
  readonly sourceModule: string;
  readonly title: string;
  readonly body: string;
  readonly dismissible: true;
  readonly blocking: false;
  readonly status: TipStatus;
  readonly createdAt: Date;
  readonly dismissedAt?: Date;
  readonly a11y: TipA11yMeta;
  readonly tags: readonly string[];
  readonly relatedActionIds: readonly string[];
}

export interface TipDraft {
  readonly id?: string;
  readonly domain: ExperienceDomain;
  readonly sourceModule: string;
  readonly title: string;
  readonly body: string;
  readonly tags?: readonly string[];
  readonly relatedActionIds?: readonly string[];
  readonly a11y?: Partial<TipA11yMeta>;
}

export interface TourStep {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly targetHint: string;
  readonly order: number;
  readonly optional: boolean;
  readonly skipLabel: string;
}

export interface TourDefinition {
  readonly id: string;
  readonly title: string;
  readonly steps: readonly TourStep[];
  readonly dismissible: true;
}

export interface TutorialLesson {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly estimatedMinutes: number;
  readonly steps: readonly string[];
  readonly domain: ExperienceDomain;
}

export interface SampleProjectSpec {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly workspaceKinds: readonly ("video" | "audio" | "design")[];
  readonly assetCount: number;
  readonly beginnerFriendly: boolean;
}

export interface ChecklistItem {
  readonly id: string;
  readonly label: string;
  readonly completed: boolean;
  readonly optional: boolean;
  readonly order: number;
}

export interface Checklist {
  readonly id: string;
  readonly projectId: string;
  readonly title: string;
  readonly items: readonly ChecklistItem[];
}

export interface PreferenceProfile {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly values: Readonly<Record<string, string | number | boolean>>;
}

export interface KeyboardProfile {
  readonly id: string;
  readonly name: string;
  readonly bindings: Readonly<Record<string, string>>;
}

export interface AccessibilityProfile {
  readonly id: string;
  readonly name: string;
  readonly reduceMotion: boolean;
  readonly highContrast: boolean;
  readonly largerTargets: boolean;
  readonly screenReaderHints: boolean;
  readonly keyboardOnly: boolean;
}

export interface WorkspacePreset {
  readonly id: string;
  readonly name: string;
  readonly layoutHint: string;
  readonly panels: readonly string[];
  readonly themeHint?: string;
}

export interface EmptyStateSpec {
  readonly id: string;
  readonly context: string;
  readonly headline: string;
  readonly guidance: string;
  readonly primaryActionLabel: string;
  readonly secondaryActionLabel?: string;
}

export interface LoadingStateSpec {
  readonly id: string;
  readonly context: string;
  readonly message: string;
  readonly determinate: boolean;
  readonly progress?: number;
}

export interface ErrorRecoverySpec {
  readonly id: string;
  readonly errorCode: string;
  readonly userMessage: string;
  readonly recoveryActions: readonly string[];
  readonly recoverable: boolean;
}

export interface ProgressIndicatorSpec {
  readonly id: string;
  readonly label: string;
  readonly current: number;
  readonly total: number;
  readonly unit: string;
}

export interface SuccessMomentSpec {
  readonly id: string;
  readonly title: string;
  readonly message: string;
  readonly nextActions: readonly string[];
  readonly celebrateLightly: true;
}

/**
 * Experience policy — human-first, professional-first, SIL-aligned.
 */
export interface ExperiencePolicy {
  readonly everyWorkflowReducesClicks: true;
  readonly everyScreenReducesConfusion: true;
  readonly everyInteractionSavesTime: true;
  readonly humanFirst: true;
  readonly professionalFirst: true;
  readonly neverInterruptUsers: true;
  readonly everyTipDismissible: true;
  readonly neverBlocking: true;
  readonly alignWithSil: true;
  assertTip(tip: Tip): void;
  describe(): readonly string[];
}

export const CEX_MODULE_IDS = {
  firstRun: "cex.onboarding.first-run",
  workspaceTour: "cex.onboarding.workspace-tour",
  interactiveTutorials: "cex.onboarding.interactive-tutorials",
  sampleProjects: "cex.onboarding.sample-projects",
  beginnerMode: "cex.onboarding.beginner-mode",
  quickStartTemplates: "cex.productivity.quick-start-templates",
  recentWorkHub: "cex.productivity.recent-work-hub",
  favorites: "cex.productivity.favorites",
  smartWorkspaceSwitching: "cex.productivity.smart-workspace-switching",
  commandSearchEverywhere: "cex.productivity.command-search",
  oneClickProjectSetup: "cex.workflow.one-click-setup",
  smartFolderStructure: "cex.workflow.smart-folders",
  automaticAssetOrganization: "cex.workflow.auto-organize",
  projectChecklists: "cex.workflow.project-checklists",
  deliverableWizard: "cex.workflow.deliverable-wizard",
  contextualTips: "cex.help.contextual-tips",
  keyboardShortcutGuide: "cex.help.keyboard-guide",
  searchableHelpCenter: "cex.help.help-center",
  workflowAssistant: "cex.help.workflow-assistant",
  interactiveLearning: "cex.help.interactive-learning",
  emptyStates: "cex.quality.empty-states",
  loadingExperience: "cex.quality.loading",
  errorRecovery: "cex.quality.error-recovery",
  progressIndicators: "cex.quality.progress",
  successExperience: "cex.quality.success",
  personalizedDashboard: "cex.customization.dashboard",
  workspacePresets: "cex.customization.workspace-presets",
  keyboardProfiles: "cex.customization.keyboard-profiles",
  accessibilityProfiles: "cex.customization.a11y-profiles",
  userPreferences: "cex.customization.user-preferences",
} as const;

export type CexModuleId = (typeof CEX_MODULE_IDS)[keyof typeof CEX_MODULE_IDS];
