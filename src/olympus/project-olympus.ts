import type { CreatorExperienceExcellence } from "../creator-experience/creator-experience-layer.js";
import type { CreatorEconomyFoundation } from "../creator-economy/creator-economy-foundation.js";
import type { CreatorE2EWorkflow } from "../creator-e2e-workflow/creator-e2e-workflow.js";
import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import {
  createProjectAssetFoundation,
  type ProjectAssetFoundation,
} from "../project-asset-foundation/foundation.js";
import type { StudioIntelligenceLayer } from "../studio-intelligence/studio-intelligence-layer.js";
import {
  createStudioShell,
  type StudioShell,
} from "../workspace/studio-shell.js";
import {
  createOlympusA11y,
  type OlympusA11y,
} from "./accessibility/a11y.js";
import {
  createOlympusAuditRunner,
  type AuditContext,
  type OlympusAuditRunner,
} from "./audits/runner.js";
import {
  createOlympusPerformance,
  type OlympusPerformance,
} from "./performance/monitors.js";
import {
  OLYMPUS_IMPROVEMENT_IDS,
  OLYMPUS_PHASE_FLAG,
  OLYMPUS_SERVICE_IDS,
  OLYMPUS_VERSION,
  type AuditReport,
  type OlympusLifecycle,
  type UnificationIdentityReport,
} from "./types.js";
import { createUnifiedAssets, type UnifiedAssets } from "./unification/assets.js";
import {
  createUnifiedSearch,
  type UnifiedSearch,
} from "./unification/command-search.js";
import {
  createUnifiedCommandPalette,
  type UnifiedCommandPalette,
} from "./unification/commands.js";
import {
  createUnifiedExport,
  type UnifiedExport,
} from "./unification/export-experience.js";
import {
  createUnifiedNavigation,
  type UnifiedNavigation,
} from "./unification/navigation.js";
import {
  createUnifiedNotifications,
  type UnifiedNotifications,
} from "./unification/notifications.js";
import {
  createUnifiedPreferences,
  type UnifiedPreferences,
} from "./unification/preferences.js";
import {
  createUnifiedProjects,
  type UnifiedProjects,
} from "./unification/projects.js";
import {
  createUnifiedShortcuts,
  type UnifiedShortcuts,
} from "./unification/shortcuts.js";
import { createUnifiedTheme, type UnifiedTheme } from "./unification/theme.js";
import {
  createUnifiedAccessibility,
  type UnifiedAccessibility,
} from "./ux/accessibility.js";
import {
  createUnifiedOnboarding,
  type UnifiedOnboarding,
} from "./ux/onboarding.js";
import {
  createClickBudgetPolicy,
  createDiscoverabilityPolicy,
  createWorkflowSpeedPolicy,
  type ClickBudgetPolicy,
  type DiscoverabilityPolicy,
  type WorkflowSpeedPolicy,
} from "./ux/policies.js";
import {
  createOlympusReadiness,
  type OlympusReadiness,
  type OlympusReadinessResult,
} from "./verification/readiness.js";
import { creatorEconomyPaymentsAbsent } from "../creator-economy/verification/payments-absent.js";

export interface ProjectOlympusOptions {
  readonly shell?: StudioShell;
  readonly foundation?: ProjectAssetFoundation;
  readonly sil?: StudioIntelligenceLayer;
  readonly creatorEconomy?: CreatorEconomyFoundation;
  readonly creatorE2e?: CreatorE2EWorkflow;
  /** Sprint X.3 Creator Experience Excellence — compose onboarding */
  readonly creatorExperience?: CreatorExperienceExcellence;
  /** Soft link to Sprint X.3 module id when layer not injected */
  readonly creatorExperienceModule?: string;
  readonly seedDefaults?: boolean;
  readonly ensureAdlTheme?: boolean;
}

export interface ProjectOlympus {
  readonly version: string;
  readonly lifecycle: OlympusLifecycle;
  readonly kernel: StudioKernel;
  readonly shell: StudioShell;
  readonly foundation: ProjectAssetFoundation;
  readonly sil?: StudioIntelligenceLayer;
  readonly creatorEconomy?: CreatorEconomyFoundation;
  readonly creatorE2e?: CreatorE2EWorkflow;
  readonly creatorExperience?: CreatorExperienceExcellence;

  /** Unification 1–10 */
  readonly navigation: UnifiedNavigation;
  readonly search: UnifiedSearch;
  readonly commands: UnifiedCommandPalette;
  readonly notifications: UnifiedNotifications;
  readonly preferences: UnifiedPreferences;
  readonly theme: UnifiedTheme;
  readonly shortcuts: UnifiedShortcuts;
  readonly assets: UnifiedAssets;
  readonly projects: UnifiedProjects;
  readonly exportExperience: UnifiedExport;

  /** UX 11–15 */
  readonly clickBudget: ClickBudgetPolicy;
  readonly workflowSpeed: WorkflowSpeedPolicy;
  readonly discoverability: DiscoverabilityPolicy;
  readonly onboarding: UnifiedOnboarding;
  readonly accessibility: UnifiedAccessibility;

  /** Performance 16–20 */
  readonly performance: OlympusPerformance;

  /** Audits 21–30 */
  readonly audits: OlympusAuditRunner;

  readonly a11y: OlympusA11y;
  readonly readiness: OlympusReadiness;
  readonly improvementIds: typeof OLYMPUS_IMPROVEMENT_IDS;

  boot(): void;
  shutdown(reason?: string): void;
  verify(): OlympusReadinessResult;
  unificationIdentity(): UnificationIdentityReport;
  runAudits(docPaths?: readonly string[]): readonly AuditReport[];
}

/**
 * Project Olympus — composition root that WIRES existing Studio systems.
 * Alias: createStudioUnification
 */
export function createProjectOlympus(
  options: ProjectOlympusOptions = {},
): ProjectOlympus {
  const seedDefaults = options.seedDefaults !== false;
  const ensureAdlTheme = options.ensureAdlTheme !== false;
  const start = performance.now();

  const ownsShell = options.shell === undefined;
  const shell =
    options.shell ??
    createStudioShell({
      ...(options.sil?.kernel !== undefined
        ? { kernel: options.sil.kernel }
        : options.creatorExperience?.kernel !== undefined
          ? { kernel: options.creatorExperience.kernel }
          : options.creatorEconomy?.kernel !== undefined
            ? { kernel: options.creatorEconomy.kernel }
            : {}),
      seedDefaults,
    });

  const ownsFoundation = options.foundation === undefined;
  const foundation =
    options.foundation ??
    createProjectAssetFoundation({
      shell,
      kernel: shell.kernel,
      seedDefaults,
    });

  const kernel = shell.kernel;
  const events: EventBus = kernel.events;
  const sil = options.sil;
  const creatorEconomy = options.creatorEconomy;
  const creatorE2e = options.creatorE2e;
  const creatorExperience = options.creatorExperience;

  const navigation = createUnifiedNavigation(shell.navigation);
  const commands = createUnifiedCommandPalette(shell.commands);
  const search = createUnifiedSearch({
    commands: shell.commands,
    navigation: shell.navigation,
    assets: foundation.search,
  });
  const notifications = createUnifiedNotifications({
    center: shell.notifications,
    routingBoundToCenter: true,
  });
  const preferences = createUnifiedPreferences(shell.preferences);
  const theme = createUnifiedTheme(shell.theme);
  const shortcuts = createUnifiedShortcuts(shell.shortcuts);
  const assets = createUnifiedAssets({
    registry: foundation.assets,
    search: foundation.search,
    recent: foundation.recentFiles,
    favorites: foundation.favorites,
  });
  const projects = createUnifiedProjects({
    projects: foundation.projects,
    workspaceProjects: foundation.workspaceProjects,
    workspaces: shell.workspaces,
    multiWorkspace: shell.multiWorkspace,
  });
  const exportExperience = createUnifiedExport({
    exportQueue: foundation.exportQueue,
    importQueue: foundation.importQueue,
  });

  const clickBudget = createClickBudgetPolicy();
  const workflowSpeed = createWorkflowSpeedPolicy();
  const discoverability = createDiscoverabilityPolicy();
  const cexModule =
    options.creatorExperienceModule ??
    (creatorExperience !== undefined ? "creator-experience" : undefined);
  const onboarding = createUnifiedOnboarding({
    ...(cexModule !== undefined
      ? { creatorExperienceModule: cexModule }
      : {}),
  });
  const accessibility = createUnifiedAccessibility(shell.accessibility);
  const performanceMonitor = createOlympusPerformance();
  const audits = createOlympusAuditRunner();
  const a11y = createOlympusA11y();
  const readiness = createOlympusReadiness();

  let lifecycle: OlympusLifecycle = "created";
  performanceMonitor.recordStartup(performance.now() - start);

  const olympus: ProjectOlympus = {
    version: OLYMPUS_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    shell,
    foundation,
    ...(sil !== undefined ? { sil } : {}),
    ...(creatorEconomy !== undefined ? { creatorEconomy } : {}),
    ...(creatorE2e !== undefined ? { creatorE2e } : {}),
    ...(creatorExperience !== undefined ? { creatorExperience } : {}),
    navigation,
    search,
    commands,
    notifications,
    preferences,
    theme,
    shortcuts,
    assets,
    projects,
    exportExperience,
    clickBudget,
    workflowSpeed,
    discoverability,
    onboarding,
    accessibility,
    performance: performanceMonitor,
    audits,
    a11y,
    readiness,
    improvementIds: OLYMPUS_IMPROVEMENT_IDS,

    unificationIdentity() {
      const duplicateSurfaces: string[] = [];
      if (!navigation.isCanonical(shell.navigation)) {
        duplicateSurfaces.push("navigation");
      }
      if (!commands.isCanonical(shell.commands)) {
        duplicateSurfaces.push("commands");
      }
      if (!notifications.isCanonical(shell.notifications)) {
        duplicateSurfaces.push("notifications");
      }
      if (!preferences.isCanonical(shell.preferences)) {
        duplicateSurfaces.push("preferences");
      }
      if (!theme.isCanonical(shell.theme)) {
        duplicateSurfaces.push("theme");
      }
      if (!shortcuts.isCanonical(shell.shortcuts)) {
        duplicateSurfaces.push("shortcuts");
      }
      if (!notifications.routingUsesCanonicalSink()) {
        duplicateSurfaces.push("notification-routing-sink");
      }
      return {
        singleNavigationRegistry: navigation.isCanonical(shell.navigation),
        singleCommandRegistry: commands.isCanonical(shell.commands),
        singleNotificationCenter: notifications.isCanonical(
          shell.notifications,
        ),
        singlePreferencesSystem: preferences.isCanonical(shell.preferences),
        singleThemeManager: theme.isCanonical(shell.theme),
        singleShortcutEngine: shortcuts.isCanonical(shell.shortcuts),
        duplicateSurfaces: Object.freeze(duplicateSurfaces),
      };
    },

    runAudits(docPaths = []) {
      const identity = this.unificationIdentity();
      const missing = theme.missingAdlTokens();
      const ctx: AuditContext = {
        hasShell: true,
        hasFoundation: true,
        hasSil: sil !== undefined,
        hasCreatorEconomy: creatorEconomy !== undefined,
        hasCreatorE2e: creatorE2e !== undefined,
        hasCreatorExperience:
          creatorExperience !== undefined ||
          options.creatorExperienceModule !== undefined,
        adlThemeTokensPresent: missing.length === 0,
        missingAdlTokens: missing,
        singleCommandRegistry: identity.singleCommandRegistry,
        singleNavigationRegistry: identity.singleNavigationRegistry,
        singleNotificationCenter: identity.singleNotificationCenter,
        commandCount: shell.commands.list().length,
        shortcutOrphans: shortcuts.orphanBindings(shell.commands).length,
        chordCollisions: shortcuts.chordCollisions().length,
        a11yOk: accessibility.verifyContracts().ok,
        documentationPathsPresent: docPaths,
        requiredDocPaths: [
          "architecture/SPRINT_X4_PROJECT_OLYMPUS/README.md",
          "architecture/SPRINT_X4_PROJECT_OLYMPUS/IMPROVEMENT_INDEX.md",
          "architecture/SPRINT_X4_PROJECT_OLYMPUS/PRODUCT_READINESS.md",
          "architecture/SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/README.md",
        ],
        errorRecoveryHooks: ["shutdown", "boot_guard", "unknown_command"],
        marketplacePaymentsAbsent:
          creatorEconomy === undefined
            ? true
            : creatorEconomyPaymentsAbsent(creatorEconomy),
        ...(sil !== undefined
          ? {
              silPolicyCompliant:
                sil.policy.humanFinalControl &&
                !sil.policy.allowCloudAi &&
                !sil.policy.allowLlmPrompts,
            }
          : {}),
      };
      return audits.runAll(ctx);
    },

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Project Olympus already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error("Project Olympus shut down; create a new instance");
      }

      if (shell.lifecycle === "created") {
        shell.boot();
      }
      if (foundation.lifecycle === "created") {
        foundation.boot();
      }
      if (sil && sil.lifecycle === "created") {
        sil.boot();
      }
      if (creatorEconomy && creatorEconomy.lifecycle === "created") {
        creatorEconomy.boot();
      }
      if (creatorE2e && creatorE2e.lifecycle === "created") {
        creatorE2e.boot();
      }
      if (creatorExperience && creatorExperience.lifecycle === "created") {
        creatorExperience.boot();
      }

      if (!kernel.featureFlags.has(OLYMPUS_PHASE_FLAG)) {
        kernel.featureFlags.define({
          key: OLYMPUS_PHASE_FLAG,
          description: "Sprint X.4 Project Olympus product excellence",
          defaultEnabled: true,
        });
      }
      kernel.featureFlags.set(OLYMPUS_PHASE_FLAG, true);

      if (ensureAdlTheme) {
        theme.ensureAdlBaseline();
      }

      if (!shell.commands.get("olympus.help")) {
        shell.commands.register({
          id: "olympus.help",
          title: "Olympus: Product Excellence Help",
          description: "Unified Studio surfaces and audits",
          keywords: ["olympus", "unify", "search", "help"],
          category: "olympus",
          handler: () => {
            a11y.announceUnification("Olympus help invoked");
          },
        });
      }

      const registerService = (id: string, factory: () => unknown): void => {
        if (!kernel.services.has(id)) {
          kernel.services.register({ id, factory, singleton: true });
        }
      };
      registerService(OLYMPUS_SERVICE_IDS.foundation, () => olympus);
      registerService(OLYMPUS_SERVICE_IDS.unification, () => ({
        navigation,
        search,
        commands,
        notifications,
        preferences,
        theme,
        shortcuts,
        assets,
        projects,
        exportExperience,
      }));
      registerService(OLYMPUS_SERVICE_IDS.audits, () => audits);
      registerService(OLYMPUS_SERVICE_IDS.performance, () => performanceMonitor);
      registerService(OLYMPUS_SERVICE_IDS.a11y, () => a11y);
      registerService(OLYMPUS_SERVICE_IDS.readiness, () => readiness);

      lifecycle = "booted";
      events.publish("olympus.booted", { version: OLYMPUS_VERSION });
      a11y.announceUnification("Project Olympus booted");
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Project Olympus is not booted");
      }
      events.publish("olympus.shutdown", reason ? { reason } : {});
      lifecycle = "shutdown";
      if (ownsFoundation && foundation.lifecycle === "booted") {
        foundation.shutdown(reason);
      }
      if (ownsShell && shell.lifecycle === "booted") {
        shell.shutdown(reason);
      }
    },

    verify() {
      return readiness.verify(olympus);
    },
  };

  return olympus;
}

/** Alias for createProjectOlympus */
export const createStudioUnification = createProjectOlympus;
