/**
 * Creator Experience Excellence public API (Sprint X.3).
 * Headless onboarding, productivity, workflow, help, quality, customization.
 */

export {
  createCreatorExperienceExcellence,
  createCreatorExperienceLayer,
  type CreatorExperienceExcellence,
  type CreatorExperienceExcellenceOptions,
  type CexModuleRef,
} from "./creator-experience-layer.js";

export {
  CEX_MODULE_IDS,
  CEX_SERVICE_IDS,
  CEX_SPRINT_FLAG,
  CEX_VERSION,
  type AccessibilityProfile,
  type CexLifecycle,
  type CexModuleId,
  type Checklist,
  type ChecklistItem as ExperienceChecklistItem,
  type EmptyStateSpec,
  type ErrorRecoverySpec,
  type ExperienceAction,
  type ExperienceActionKind,
  type ExperienceDomain,
  type ExperiencePolicy,
  type KeyboardProfile,
  type LoadingStateSpec,
  type PreferenceProfile,
  type ProgressIndicatorSpec,
  type SampleProjectSpec,
  type SuccessMomentSpec,
  type Tip,
  type TipA11yMeta,
  type TipDraft,
  type TipStatus,
  type TourDefinition,
  type TourStep,
  type TutorialLesson,
  type WorkspacePreset,
} from "./types.js";

export { createExperiencePolicy } from "./core/experience-policy.js";
export { createTipStore, type TipStore } from "./core/tip-store.js";

export {
  createCreatorExperienceA11y,
  type CreatorExperienceA11y,
} from "./accessibility/a11y.js";

export {
  createCreatorExperienceReadiness,
  type CreatorExperienceReadiness,
  type ReadinessIssue as CexReadinessIssue,
  type ReadinessResult as CexReadinessResult,
} from "./verification/readiness.js";

export { createFirstRunExperience } from "./onboarding/first-run-experience.js";
export { createWorkspaceTour } from "./onboarding/workspace-tour.js";
export { createInteractiveTutorials } from "./onboarding/interactive-tutorials.js";
export { createSampleProjects } from "./onboarding/sample-projects.js";
export { createBeginnerMode } from "./onboarding/beginner-mode.js";

export { createQuickStartTemplates } from "./productivity/quick-start-templates.js";
export { createRecentWorkHub } from "./productivity/recent-work-hub.js";
export { createExperienceFavorites } from "./productivity/favorites.js";
export { createSmartWorkspaceSwitching } from "./productivity/smart-workspace-switching.js";
export { createCommandSearchEverywhere } from "./productivity/command-search-everywhere.js";

export { createOneClickProjectSetup } from "./workflow/one-click-project-setup.js";
export { createSmartFolderStructure } from "./workflow/smart-folder-structure.js";
export { createAutomaticAssetOrganization } from "./workflow/automatic-asset-organization.js";
export { createProjectChecklists } from "./workflow/project-checklists.js";
export { createDeliverableWizard } from "./workflow/deliverable-wizard.js";

export { createContextualTips } from "./help/contextual-tips.js";
export { createKeyboardShortcutGuide } from "./help/keyboard-shortcut-guide.js";
export { createSearchableHelpCenter } from "./help/searchable-help-center.js";
export { createWorkflowAssistant } from "./help/workflow-assistant.js";
export { createInteractiveLearning } from "./help/interactive-learning.js";

export { createEmptyStateImprovements } from "./quality/empty-state-improvements.js";
export { createLoadingExperience } from "./quality/loading-experience.js";
export { createErrorRecoveryUx } from "./quality/error-recovery-ux.js";
export { createProgressIndicators } from "./quality/progress-indicators.js";
export { createSuccessExperience } from "./quality/success-experience.js";

export { createPersonalizedDashboard } from "./customization/personalized-dashboard.js";
export { createWorkspacePresets } from "./customization/workspace-presets.js";
export { createKeyboardProfiles } from "./customization/keyboard-profiles.js";
export { createAccessibilityProfiles } from "./customization/accessibility-profiles.js";
export { createUserPreferences } from "./customization/user-preferences.js";
