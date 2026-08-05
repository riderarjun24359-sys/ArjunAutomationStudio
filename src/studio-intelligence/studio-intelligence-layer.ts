import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import { createStudioKernel } from "../kernel/studio-kernel.js";
import type { UnifiedCreativeProject } from "../unified-creative-project/unified-creative-project.js";
import {
  createStudioIntelligenceA11y,
  type StudioIntelligenceA11y,
} from "./accessibility/a11y.js";
import { createAssetOrganizationSuggestions } from "./asset/asset-organization-suggestions.js";
import { createBrandConsistencyEngine } from "./asset/brand-consistency-engine.js";
import { createDuplicateAssetDetection } from "./asset/duplicate-asset-detection.js";
import { createMissingAssetDetection } from "./asset/missing-asset-detection.js";
import { createSmartCollections } from "./asset/smart-collections.js";
import type { SilAnalyzer } from "./core/analyzer.js";
import { createIntelligencePolicy } from "./core/intelligence-policy.js";
import {
  createSuggestionStore,
  type SuggestionStore,
} from "./core/suggestion-store.js";
import { createCertificationRecommendations } from "./creator/certification-recommendations.js";
import { createCreatorProgressDashboard } from "./creator/creator-progress-dashboard.js";
import { createMarketplaceReadiness } from "./creator/marketplace-readiness.js";
import { createPortfolioSuggestions } from "./creator/portfolio-suggestions.js";
import { createSkillGrowthSuggestions } from "./creator/skill-growth-suggestions.js";
import { createOneClickAutomationSuggestions } from "./productivity/one-click-automation-suggestions.js";
import { createRepetitiveTaskDetection } from "./productivity/repetitive-task-detection.js";
import { createSmartShortcuts } from "./productivity/smart-shortcuts.js";
import { createTimeSavingInsights } from "./productivity/time-saving-insights.js";
import { createWorkflowTemplates } from "./productivity/workflow-templates.js";
import { createDeadlineRiskAnalyzer } from "./project/deadline-risk-analyzer.js";
import { createDeliverableReadiness } from "./project/deliverable-readiness.js";
import { createProjectHealthEngine } from "./project/project-health-engine.js";
import { createProjectRecommendations } from "./project/project-recommendations.js";
import { createWorkflowProgressIntelligence } from "./project/workflow-progress-intelligence.js";
import { createAccessibilitySuggestions } from "./quality/accessibility-suggestions.js";
import { createDeliveryChecklist } from "./quality/delivery-checklist.js";
import { createExportReadiness } from "./quality/export-readiness.js";
import { createMissingReviewDetection } from "./quality/missing-review-detection.js";
import { createNamingConventionChecker } from "./quality/naming-convention-checker.js";
import {
  SIL_PHASE_FLAG,
  SIL_SERVICE_IDS,
  SIL_VERSION,
  type IntelligencePolicy,
  type SilAnalyzeContext,
  type SilAnalyzeResult,
  type SilLifecycle,
  type Suggestion,
} from "./types.js";
import {
  createStudioIntelligenceReadiness,
  type ReadinessResult,
  type StudioIntelligenceReadiness,
} from "./verification/readiness.js";
import { createAudioWorkflowAssistant } from "./workspace/audio-workflow-assistant.js";
import { createCrossWorkspaceSuggestions } from "./workspace/cross-workspace-suggestions.js";
import { createDesignWorkflowAssistant } from "./workspace/design-workflow-assistant.js";
import { createPerformanceAdvisor } from "./workspace/performance-advisor.js";
import { createVideoWorkflowAssistant } from "./workspace/video-workflow-assistant.js";

export interface StudioIntelligenceLayerOptions {
  readonly kernel?: StudioKernel;
  readonly unifiedProject?: UnifiedCreativeProject;
  readonly seedDefaults?: boolean;
}

export interface StudioIntelligenceLayer {
  readonly version: string;
  readonly lifecycle: SilLifecycle;
  readonly kernel: StudioKernel;
  readonly unifiedProject?: UnifiedCreativeProject;
  readonly policy: IntelligencePolicy;
  readonly suggestions: SuggestionStore;
  readonly modules: readonly SilAnalyzer[];
  readonly a11y: StudioIntelligenceA11y;
  readonly readiness: StudioIntelligenceReadiness;

  /** Project intelligence */
  readonly projectHealth: SilAnalyzer;
  readonly deadlineRisk: SilAnalyzer;
  readonly workflowProgress: SilAnalyzer;
  readonly deliverableReadiness: SilAnalyzer;
  readonly projectRecommendations: SilAnalyzer;

  /** Asset intelligence */
  readonly duplicateAssets: SilAnalyzer;
  readonly missingAssets: SilAnalyzer;
  readonly brandConsistency: SilAnalyzer;
  readonly assetOrganization: SilAnalyzer;
  readonly smartCollections: ReturnType<typeof createSmartCollections>;

  /** Workspace intelligence */
  readonly videoWorkflow: SilAnalyzer;
  readonly audioWorkflow: SilAnalyzer;
  readonly designWorkflow: SilAnalyzer;
  readonly crossWorkspace: SilAnalyzer;
  readonly performanceAdvisor: SilAnalyzer;

  /** Productivity */
  readonly repetitiveTasks: SilAnalyzer;
  readonly workflowTemplates: ReturnType<typeof createWorkflowTemplates>;
  readonly oneClickAutomation: SilAnalyzer;
  readonly smartShortcuts: ReturnType<typeof createSmartShortcuts>;
  readonly timeSaving: SilAnalyzer;

  /** Quality */
  readonly exportReadiness: SilAnalyzer;
  readonly missingReview: SilAnalyzer;
  readonly accessibilitySuggestions: SilAnalyzer;
  readonly namingConvention: SilAnalyzer;
  readonly deliveryChecklist: ReturnType<typeof createDeliveryChecklist>;

  /** Creator intelligence */
  readonly portfolioSuggestions: SilAnalyzer;
  readonly marketplaceReadiness: SilAnalyzer;
  readonly certificationRecommendations: SilAnalyzer;
  readonly skillGrowth: SilAnalyzer;
  readonly creatorProgress: ReturnType<typeof createCreatorProgressDashboard>;

  boot(): void;
  shutdown(reason?: string): void;
  verify(): ReadinessResult;
  /** Non-blocking analyze pass across all modules */
  analyze(context: SilAnalyzeContext): SilAnalyzeResult;
  dismiss(suggestionId: string): Suggestion | undefined;
  listSuggestions(filter?: {
    status?: Suggestion["status"];
    category?: Suggestion["category"];
  }): readonly Suggestion[];
}

/**
 * Studio Intelligence Layer — composition root (Phase X.2).
 * Deterministic orchestration intelligence. Not a chatbot.
 * Alias: createSIL
 */
export function createStudioIntelligenceLayer(
  options: StudioIntelligenceLayerOptions = {},
): StudioIntelligenceLayer {
  const seedDefaults = options.seedDefaults !== false;
  const unifiedProject = options.unifiedProject;
  const kernel =
    options.kernel ??
    unifiedProject?.kernel ??
    createStudioKernel({ seedDefaults });
  const events: EventBus = kernel.events;

  let lifecycle: SilLifecycle = "created";

  const policy = createIntelligencePolicy();
  const suggestions = createSuggestionStore({ events, policy });
  const a11y = createStudioIntelligenceA11y();
  const readiness = createStudioIntelligenceReadiness();

  const projectHealth = createProjectHealthEngine();
  const deadlineRisk = createDeadlineRiskAnalyzer();
  const workflowProgress = createWorkflowProgressIntelligence();
  const deliverableReadiness = createDeliverableReadiness();
  const projectRecommendations = createProjectRecommendations();

  const duplicateAssets = createDuplicateAssetDetection();
  const missingAssets = createMissingAssetDetection();
  const brandConsistency = createBrandConsistencyEngine();
  const assetOrganization = createAssetOrganizationSuggestions();
  const smartCollections = createSmartCollections();

  const videoWorkflow = createVideoWorkflowAssistant();
  const audioWorkflow = createAudioWorkflowAssistant();
  const designWorkflow = createDesignWorkflowAssistant();
  const crossWorkspace = createCrossWorkspaceSuggestions();
  const performanceAdvisor = createPerformanceAdvisor();

  const repetitiveTasks = createRepetitiveTaskDetection();
  const workflowTemplates = createWorkflowTemplates();
  const oneClickAutomation = createOneClickAutomationSuggestions();
  const smartShortcuts = createSmartShortcuts();
  const timeSaving = createTimeSavingInsights();

  const exportReadiness = createExportReadiness();
  const missingReview = createMissingReviewDetection();
  const accessibilitySuggestions = createAccessibilitySuggestions();
  const namingConvention = createNamingConventionChecker();
  const deliveryChecklist = createDeliveryChecklist();

  const portfolioSuggestions = createPortfolioSuggestions();
  const marketplaceReadiness = createMarketplaceReadiness();
  const certificationRecommendations = createCertificationRecommendations();
  const skillGrowth = createSkillGrowthSuggestions();
  const creatorProgress = createCreatorProgressDashboard();

  const modules: readonly SilAnalyzer[] = Object.freeze([
    projectHealth,
    deadlineRisk,
    workflowProgress,
    deliverableReadiness,
    projectRecommendations,
    duplicateAssets,
    missingAssets,
    brandConsistency,
    assetOrganization,
    smartCollections,
    videoWorkflow,
    audioWorkflow,
    designWorkflow,
    crossWorkspace,
    performanceAdvisor,
    repetitiveTasks,
    workflowTemplates,
    oneClickAutomation,
    smartShortcuts,
    timeSaving,
    exportReadiness,
    missingReview,
    accessibilitySuggestions,
    namingConvention,
    deliveryChecklist,
    portfolioSuggestions,
    marketplaceReadiness,
    certificationRecommendations,
    skillGrowth,
    creatorProgress,
  ]);

  const api: StudioIntelligenceLayer = {
    version: SIL_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    ...(unifiedProject !== undefined ? { unifiedProject } : {}),
    policy,
    suggestions,
    modules,
    a11y,
    readiness,
    projectHealth,
    deadlineRisk,
    workflowProgress,
    deliverableReadiness,
    projectRecommendations,
    duplicateAssets,
    missingAssets,
    brandConsistency,
    assetOrganization,
    smartCollections,
    videoWorkflow,
    audioWorkflow,
    designWorkflow,
    crossWorkspace,
    performanceAdvisor,
    repetitiveTasks,
    workflowTemplates,
    oneClickAutomation,
    smartShortcuts,
    timeSaving,
    exportReadiness,
    missingReview,
    accessibilitySuggestions,
    namingConvention,
    deliveryChecklist,
    portfolioSuggestions,
    marketplaceReadiness,
    certificationRecommendations,
    skillGrowth,
    creatorProgress,

    boot() {
      if (lifecycle === "booted") return;
      if (kernel.lifecycle === "created") kernel.boot();
      if (unifiedProject && unifiedProject.lifecycle === "created") {
        unifiedProject.boot();
      }

      if (!kernel.featureFlags.has(SIL_PHASE_FLAG)) {
        kernel.featureFlags.define({
          key: SIL_PHASE_FLAG,
          description: "Studio Intelligence Layer Phase X.2",
          defaultEnabled: true,
        });
      }
      kernel.featureFlags.set(SIL_PHASE_FLAG, true);

      const registerService = (id: string, factory: () => unknown): void => {
        if (!kernel.services.has(id)) {
          kernel.services.register({ id, factory, singleton: true });
        }
      };
      registerService(SIL_SERVICE_IDS.foundation, () => api);
      registerService(SIL_SERVICE_IDS.suggestions, () => suggestions);
      registerService(SIL_SERVICE_IDS.policy, () => policy);
      registerService(SIL_SERVICE_IDS.a11y, () => a11y);
      registerService(SIL_SERVICE_IDS.readiness, () => readiness);

      if (!kernel.health.listComponents().includes("studio-intelligence")) {
        kernel.health.register("studio-intelligence", () => {
          const healthy = lifecycle === "booted" || lifecycle === "created";
          return {
            componentId: "studio-intelligence",
            status: healthy ? "healthy" : "unhealthy",
            message: healthy ? "ok" : "not available",
            checkedAt: new Date(),
            details: {
              version: SIL_VERSION,
              lifecycle,
              modules: modules.length,
              activeSuggestions: suggestions.activeCount(),
            },
          };
        });
      }

      lifecycle = "booted";
      a11y.announce("Studio Intelligence Layer ready — assistance is optional");
      events.publish("studio-intelligence.booted", {
        version: SIL_VERSION,
        moduleCount: modules.length,
      });
    },

    shutdown(reason) {
      if (lifecycle === "shutdown") return;
      lifecycle = "shutdown";
      events.publish("studio-intelligence.shutdown", {
        reason: reason ?? "shutdown",
      });
    },

    verify() {
      return readiness.verify(api);
    },

    analyze(context) {
      const produced: Suggestion[] = [];
      for (const mod of modules) {
        produced.push(...mod.analyze(context, suggestions));
      }
      const result: SilAnalyzeResult = {
        suggestions: Object.freeze(produced),
        analyzedAt: new Date(),
        moduleIds: Object.freeze(modules.map((m) => m.moduleId)),
      };
      events.publish("studio-intelligence.analyzed", {
        suggestionCount: produced.length,
        moduleCount: modules.length,
      });
      return result;
    },

    dismiss(suggestionId) {
      return suggestions.dismiss(suggestionId);
    },

    listSuggestions(filter) {
      return suggestions.list(filter);
    },
  };

  return api;
}

/** Alias for createStudioIntelligenceLayer */
export const createSIL = createStudioIntelligenceLayer;
