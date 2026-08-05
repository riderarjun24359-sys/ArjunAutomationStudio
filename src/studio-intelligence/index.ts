/**
 * Studio Intelligence Layer public API (Phase X.2).
 * Deterministic orchestration intelligence — not a chatbot.
 */

export {
  createSIL,
  createStudioIntelligenceLayer,
  type StudioIntelligenceLayer,
  type StudioIntelligenceLayerOptions,
} from "./studio-intelligence-layer.js";

export {
  SIL_MODULE_IDS,
  SIL_PHASE_FLAG,
  SIL_RELEASE_FLAG,
  SIL_SERVICE_IDS,
  SIL_VERSION,
  type IntelligencePolicy,
  type SilAnalyzeContext,
  type SilAnalyzeResult,
  type SilAssetRecord,
  type SilActivityRecord,
  type SilCreatorSnapshot,
  type SilLifecycle,
  type SilModuleId,
  type SilProjectSnapshot,
  type Suggestion,
  type SuggestionA11yMeta,
  type SuggestionCategory,
  type SuggestionDraft,
  type SuggestionPriority,
  type SuggestionStatus,
  type WorkspaceKindHint,
} from "./types.js";

export {
  createIntelligencePolicy,
} from "./core/intelligence-policy.js";

export {
  createSuggestionStore,
  type SuggestionStore,
} from "./core/suggestion-store.js";

export type { SilAnalyzer } from "./core/analyzer.js";

export {
  createStudioIntelligenceA11y,
  type StudioIntelligenceA11y,
} from "./accessibility/a11y.js";

export {
  createStudioIntelligenceReadiness,
  type ReadinessIssue,
  type ReadinessResult,
  type StudioIntelligenceReadiness,
} from "./verification/readiness.js";

export { createProjectHealthEngine } from "./project/project-health-engine.js";
export { createDeadlineRiskAnalyzer } from "./project/deadline-risk-analyzer.js";
export { createWorkflowProgressIntelligence } from "./project/workflow-progress-intelligence.js";
export { createDeliverableReadiness } from "./project/deliverable-readiness.js";
export { createProjectRecommendations } from "./project/project-recommendations.js";

export { createDuplicateAssetDetection } from "./asset/duplicate-asset-detection.js";
export { createMissingAssetDetection } from "./asset/missing-asset-detection.js";
export { createBrandConsistencyEngine } from "./asset/brand-consistency-engine.js";
export { createAssetOrganizationSuggestions } from "./asset/asset-organization-suggestions.js";
export {
  createSmartCollections,
  type SmartCollectionProposal,
} from "./asset/smart-collections.js";

export { createVideoWorkflowAssistant } from "./workspace/video-workflow-assistant.js";
export { createAudioWorkflowAssistant } from "./workspace/audio-workflow-assistant.js";
export { createDesignWorkflowAssistant } from "./workspace/design-workflow-assistant.js";
export { createCrossWorkspaceSuggestions } from "./workspace/cross-workspace-suggestions.js";
export { createPerformanceAdvisor } from "./workspace/performance-advisor.js";

export { createRepetitiveTaskDetection } from "./productivity/repetitive-task-detection.js";
export {
  createWorkflowTemplates,
  type WorkflowTemplate,
} from "./productivity/workflow-templates.js";
export { createOneClickAutomationSuggestions } from "./productivity/one-click-automation-suggestions.js";
export {
  createSmartShortcuts,
  type ShortcutHint,
} from "./productivity/smart-shortcuts.js";
export { createTimeSavingInsights } from "./productivity/time-saving-insights.js";

export { createExportReadiness } from "./quality/export-readiness.js";
export { createMissingReviewDetection } from "./quality/missing-review-detection.js";
export { createAccessibilitySuggestions } from "./quality/accessibility-suggestions.js";
export { createNamingConventionChecker } from "./quality/naming-convention-checker.js";
export {
  createDeliveryChecklist,
  type ChecklistItem,
} from "./quality/delivery-checklist.js";

export { createPortfolioSuggestions } from "./creator/portfolio-suggestions.js";
export { createMarketplaceReadiness } from "./creator/marketplace-readiness.js";
export { createCertificationRecommendations } from "./creator/certification-recommendations.js";
export { createSkillGrowthSuggestions } from "./creator/skill-growth-suggestions.js";
export {
  createCreatorProgressDashboard,
  type CreatorProgressSnapshot,
} from "./creator/creator-progress-dashboard.js";
