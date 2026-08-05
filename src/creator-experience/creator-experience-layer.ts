import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import { createStudioKernel } from "../kernel/studio-kernel.js";
import type { StudioIntelligenceLayer } from "../studio-intelligence/studio-intelligence-layer.js";
import type { UnifiedCreativeProject } from "../unified-creative-project/unified-creative-project.js";
import {
  createCreatorExperienceA11y,
  type CreatorExperienceA11y,
} from "./accessibility/a11y.js";
import { createExperiencePolicy } from "./core/experience-policy.js";
import { createTipStore, type TipStore } from "./core/tip-store.js";
import { createAccessibilityProfiles } from "./customization/accessibility-profiles.js";
import { createKeyboardProfiles } from "./customization/keyboard-profiles.js";
import { createPersonalizedDashboard } from "./customization/personalized-dashboard.js";
import { createUserPreferences } from "./customization/user-preferences.js";
import { createWorkspacePresets } from "./customization/workspace-presets.js";
import { createContextualTips } from "./help/contextual-tips.js";
import { createInteractiveLearning } from "./help/interactive-learning.js";
import { createKeyboardShortcutGuide } from "./help/keyboard-shortcut-guide.js";
import { createSearchableHelpCenter } from "./help/searchable-help-center.js";
import { createWorkflowAssistant } from "./help/workflow-assistant.js";
import { createBeginnerMode } from "./onboarding/beginner-mode.js";
import { createFirstRunExperience } from "./onboarding/first-run-experience.js";
import { createInteractiveTutorials } from "./onboarding/interactive-tutorials.js";
import { createSampleProjects } from "./onboarding/sample-projects.js";
import { createWorkspaceTour } from "./onboarding/workspace-tour.js";
import { createCommandSearchEverywhere } from "./productivity/command-search-everywhere.js";
import { createExperienceFavorites } from "./productivity/favorites.js";
import { createQuickStartTemplates } from "./productivity/quick-start-templates.js";
import { createRecentWorkHub } from "./productivity/recent-work-hub.js";
import { createSmartWorkspaceSwitching } from "./productivity/smart-workspace-switching.js";
import { createEmptyStateImprovements } from "./quality/empty-state-improvements.js";
import { createErrorRecoveryUx } from "./quality/error-recovery-ux.js";
import { createLoadingExperience } from "./quality/loading-experience.js";
import { createProgressIndicators } from "./quality/progress-indicators.js";
import { createSuccessExperience } from "./quality/success-experience.js";
import {
  CEX_MODULE_IDS,
  CEX_SERVICE_IDS,
  CEX_SPRINT_FLAG,
  CEX_VERSION,
  type CexLifecycle,
  type ExperiencePolicy,
  type Tip,
} from "./types.js";
import {
  createCreatorExperienceReadiness,
  type CreatorExperienceReadiness,
  type ReadinessResult,
} from "./verification/readiness.js";
import { createAutomaticAssetOrganization } from "./workflow/automatic-asset-organization.js";
import { createDeliverableWizard } from "./workflow/deliverable-wizard.js";
import { createOneClickProjectSetup } from "./workflow/one-click-project-setup.js";
import { createProjectChecklists } from "./workflow/project-checklists.js";
import { createSmartFolderStructure } from "./workflow/smart-folder-structure.js";

export interface CexModuleRef {
  readonly moduleId: string;
}

export interface CreatorExperienceExcellenceOptions {
  readonly kernel?: StudioKernel;
  readonly unifiedProject?: UnifiedCreativeProject;
  /** Optional SIL — Workflow Assistant may mirror suggestions as tips */
  readonly studioIntelligence?: StudioIntelligenceLayer;
  readonly seedDefaults?: boolean;
}

export interface CreatorExperienceExcellence {
  readonly version: string;
  readonly lifecycle: CexLifecycle;
  readonly kernel: StudioKernel;
  readonly unifiedProject?: UnifiedCreativeProject;
  readonly studioIntelligence?: StudioIntelligenceLayer;
  readonly policy: ExperiencePolicy;
  readonly tips: TipStore;
  readonly modules: readonly CexModuleRef[];
  readonly a11y: CreatorExperienceA11y;
  readonly readiness: CreatorExperienceReadiness;

  /** Onboarding */
  readonly firstRun: ReturnType<typeof createFirstRunExperience>;
  readonly workspaceTour: ReturnType<typeof createWorkspaceTour>;
  readonly interactiveTutorials: ReturnType<typeof createInteractiveTutorials>;
  readonly sampleProjects: ReturnType<typeof createSampleProjects>;
  readonly beginnerMode: ReturnType<typeof createBeginnerMode>;

  /** Productivity */
  readonly quickStartTemplates: ReturnType<typeof createQuickStartTemplates>;
  readonly recentWorkHub: ReturnType<typeof createRecentWorkHub>;
  readonly favorites: ReturnType<typeof createExperienceFavorites>;
  readonly smartWorkspaceSwitching: ReturnType<
    typeof createSmartWorkspaceSwitching
  >;
  readonly commandSearch: ReturnType<typeof createCommandSearchEverywhere>;

  /** Workflow */
  readonly oneClickSetup: ReturnType<typeof createOneClickProjectSetup>;
  readonly smartFolders: ReturnType<typeof createSmartFolderStructure>;
  readonly autoOrganize: ReturnType<typeof createAutomaticAssetOrganization>;
  readonly projectChecklists: ReturnType<typeof createProjectChecklists>;
  readonly deliverableWizard: ReturnType<typeof createDeliverableWizard>;

  /** Help */
  readonly contextualTips: ReturnType<typeof createContextualTips>;
  readonly keyboardGuide: ReturnType<typeof createKeyboardShortcutGuide>;
  readonly helpCenter: ReturnType<typeof createSearchableHelpCenter>;
  readonly workflowAssistant: ReturnType<typeof createWorkflowAssistant>;
  readonly interactiveLearning: ReturnType<typeof createInteractiveLearning>;

  /** Quality */
  readonly emptyStates: ReturnType<typeof createEmptyStateImprovements>;
  readonly loading: ReturnType<typeof createLoadingExperience>;
  readonly errorRecovery: ReturnType<typeof createErrorRecoveryUx>;
  readonly progress: ReturnType<typeof createProgressIndicators>;
  readonly success: ReturnType<typeof createSuccessExperience>;

  /** Customization */
  readonly dashboard: ReturnType<typeof createPersonalizedDashboard>;
  readonly workspacePresets: ReturnType<typeof createWorkspacePresets>;
  readonly keyboardProfiles: ReturnType<typeof createKeyboardProfiles>;
  readonly accessibilityProfiles: ReturnType<typeof createAccessibilityProfiles>;
  readonly userPreferences: ReturnType<typeof createUserPreferences>;

  boot(): void;
  shutdown(reason?: string): void;
  verify(): ReadinessResult;
  dismissTip(tipId: string): Tip | undefined;
  listTips(filter?: {
    status?: Tip["status"];
    domain?: Tip["domain"];
  }): readonly Tip[];
  /** Pull active SIL suggestions into Workflow Assistant tips (optional) */
  syncSilSuggestions(): readonly Tip[];
}

/**
 * Creator Experience Excellence — composition root (Sprint X.3).
 * Headless experience orchestration. Alias: createCreatorExperienceLayer
 */
export function createCreatorExperienceExcellence(
  options: CreatorExperienceExcellenceOptions = {},
): CreatorExperienceExcellence {
  const seedDefaults = options.seedDefaults !== false;
  const unifiedProject = options.unifiedProject;
  const studioIntelligence = options.studioIntelligence;
  const kernel =
    options.kernel ??
    studioIntelligence?.kernel ??
    unifiedProject?.kernel ??
    createStudioKernel({ seedDefaults });
  const events: EventBus = kernel.events;

  let lifecycle: CexLifecycle = "created";

  const policy = createExperiencePolicy();
  const tips = createTipStore({ events, policy });
  const a11y = createCreatorExperienceA11y();
  const readiness = createCreatorExperienceReadiness();

  const firstRun = createFirstRunExperience({ events, tips });
  const workspaceTour = createWorkspaceTour({ events });
  const interactiveTutorials = createInteractiveTutorials({ events });
  const sampleProjects = createSampleProjects({ events });
  const beginnerMode = createBeginnerMode({ events, tips });

  const quickStartTemplates = createQuickStartTemplates({ events });
  const recentWorkHub = createRecentWorkHub({ events });
  const favorites = createExperienceFavorites({ events });
  const smartWorkspaceSwitching = createSmartWorkspaceSwitching({ events });
  const commandSearch = createCommandSearchEverywhere({ events });

  const oneClickSetup = createOneClickProjectSetup({ events });
  const smartFolders = createSmartFolderStructure({ events });
  const autoOrganize = createAutomaticAssetOrganization({ events });
  const projectChecklists = createProjectChecklists({ events });
  const deliverableWizard = createDeliverableWizard({ events });

  const contextualTips = createContextualTips({ tips });
  const keyboardGuide = createKeyboardShortcutGuide();
  const helpCenter = createSearchableHelpCenter({ events });
  const workflowAssistant = createWorkflowAssistant({ events, tips });
  const interactiveLearning = createInteractiveLearning({ events });

  const emptyStates = createEmptyStateImprovements();
  const loading = createLoadingExperience();
  const errorRecovery = createErrorRecoveryUx({ events });
  const progress = createProgressIndicators();
  const success = createSuccessExperience({ events });

  const dashboard = createPersonalizedDashboard({ events });
  const workspacePresets = createWorkspacePresets({ events });
  const keyboardProfiles = createKeyboardProfiles({ events });
  const accessibilityProfiles = createAccessibilityProfiles({ events, a11y });
  const userPreferences = createUserPreferences({ events });

  const modules: readonly CexModuleRef[] = Object.freeze([
    firstRun,
    workspaceTour,
    interactiveTutorials,
    sampleProjects,
    beginnerMode,
    quickStartTemplates,
    recentWorkHub,
    favorites,
    smartWorkspaceSwitching,
    commandSearch,
    oneClickSetup,
    smartFolders,
    autoOrganize,
    projectChecklists,
    deliverableWizard,
    contextualTips,
    keyboardGuide,
    helpCenter,
    workflowAssistant,
    interactiveLearning,
    emptyStates,
    loading,
    errorRecovery,
    progress,
    success,
    dashboard,
    workspacePresets,
    keyboardProfiles,
    accessibilityProfiles,
    userPreferences,
  ]);

  const api: CreatorExperienceExcellence = {
    version: CEX_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    ...(unifiedProject !== undefined ? { unifiedProject } : {}),
    ...(studioIntelligence !== undefined ? { studioIntelligence } : {}),
    policy,
    tips,
    modules,
    a11y,
    readiness,
    firstRun,
    workspaceTour,
    interactiveTutorials,
    sampleProjects,
    beginnerMode,
    quickStartTemplates,
    recentWorkHub,
    favorites,
    smartWorkspaceSwitching,
    commandSearch,
    oneClickSetup,
    smartFolders,
    autoOrganize,
    projectChecklists,
    deliverableWizard,
    contextualTips,
    keyboardGuide,
    helpCenter,
    workflowAssistant,
    interactiveLearning,
    emptyStates,
    loading,
    errorRecovery,
    progress,
    success,
    dashboard,
    workspacePresets,
    keyboardProfiles,
    accessibilityProfiles,
    userPreferences,

    boot() {
      if (lifecycle === "booted") return;
      if (kernel.lifecycle === "created") kernel.boot();
      if (unifiedProject && unifiedProject.lifecycle === "created") {
        unifiedProject.boot();
      }
      if (
        studioIntelligence &&
        studioIntelligence.lifecycle === "created"
      ) {
        studioIntelligence.boot();
      }

      if (!kernel.featureFlags.has(CEX_SPRINT_FLAG)) {
        kernel.featureFlags.define({
          key: CEX_SPRINT_FLAG,
          description: "Creator Experience Excellence Sprint X.3",
          defaultEnabled: true,
        });
      }
      kernel.featureFlags.set(CEX_SPRINT_FLAG, true);

      const registerService = (id: string, factory: () => unknown): void => {
        if (!kernel.services.has(id)) {
          kernel.services.register({ id, factory, singleton: true });
        }
      };
      registerService(CEX_SERVICE_IDS.foundation, () => api);
      registerService(CEX_SERVICE_IDS.tips, () => tips);
      registerService(CEX_SERVICE_IDS.policy, () => policy);
      registerService(CEX_SERVICE_IDS.a11y, () => a11y);
      registerService(CEX_SERVICE_IDS.readiness, () => readiness);

      if (!kernel.health.listComponents().includes("creator-experience")) {
        kernel.health.register("creator-experience", () => {
          const healthy = lifecycle === "booted" || lifecycle === "created";
          return {
            componentId: "creator-experience",
            status: healthy ? "healthy" : "unhealthy",
            message: healthy ? "ok" : "not available",
            checkedAt: new Date(),
            details: {
              version: CEX_VERSION,
              lifecycle,
              modules: modules.length,
              activeTips: tips.activeCount(),
              silLinked: Boolean(studioIntelligence),
            },
          };
        });
      }

      if (seedDefaults && userPreferences.get("cex.beginner.default", false)) {
        beginnerMode.enable();
      }

      lifecycle = "booted";
      a11y.announce(
        "Creator Experience ready — tips are optional and dismissible",
      );
      events.publish("creator-experience.booted", {
        version: CEX_VERSION,
        moduleCount: modules.length,
        silLinked: Boolean(studioIntelligence),
      });
    },

    shutdown(reason) {
      if (lifecycle === "shutdown") return;
      lifecycle = "shutdown";
      events.publish("creator-experience.shutdown", {
        reason: reason ?? "shutdown",
      });
    },

    verify() {
      return readiness.verify(api);
    },

    dismissTip(tipId) {
      return tips.dismiss(tipId);
    },

    listTips(filter) {
      return tips.list(filter);
    },

    syncSilSuggestions() {
      if (!studioIntelligence) return Object.freeze([]);
      const active = studioIntelligence.listSuggestions({ status: "active" });
      return workflowAssistant.ingestSilSuggestions(active);
    },
  };

  void CEX_MODULE_IDS;
  return api;
}

/** Alias for createCreatorExperienceExcellence */
export const createCreatorExperienceLayer = createCreatorExperienceExcellence;
