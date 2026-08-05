import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import { createStudioKernel } from "../kernel/studio-kernel.js";
import type { UnifiedCreativeProject } from "../unified-creative-project/unified-creative-project.js";
import {
  createCreatorEconomyA11y,
  type CreatorEconomyA11y,
} from "./accessibility/a11y.js";
import {
  createCommissionEngine,
  type CommissionEngine,
} from "./business/commission-engine.js";
import {
  createEarningsLedger,
  type EarningsLedger,
} from "./business/earnings-ledger.js";
import {
  createRevenueDashboard,
  type RevenueDashboard,
} from "./business/revenue-dashboard.js";
import {
  createRoyaltyModel,
  type RoyaltyModel,
} from "./business/royalty-model.js";
import {
  createSaleSimulator,
  type SaleSimulator,
} from "./business/sale-simulator.js";
import {
  createSalesAnalytics,
  type SalesAnalytics,
} from "./business/sales-analytics.js";
import {
  createCategoryService,
  type CategoryService,
} from "./discovery/categories.js";
import {
  createEconomyCollectionService,
  type EconomyCollectionService,
} from "./discovery/collections.js";
import {
  createFeaturedCreatorsService,
  type FeaturedCreatorsService,
} from "./discovery/featured-creators.js";
import {
  createRecommendationEngine,
  type RecommendationEngine,
} from "./discovery/recommendation-engine.js";
import {
  createEconomySearch,
  type EconomySearch,
} from "./discovery/search.js";
import {
  createEconomyAuditTrail,
  type EconomyAuditTrail,
} from "./governance/audit-trail.js";
import {
  createFraudDetectionHooks,
  type FraudDetectionHooks,
} from "./governance/fraud-detection-hooks.js";
import {
  createMarketplacePolicies,
  type MarketplacePolicies,
} from "./governance/marketplace-policies.js";
import {
  createModerationQueue,
  type ModerationQueue,
} from "./governance/moderation-queue.js";
import {
  createReportingService,
  type ReportingService,
} from "./governance/reporting.js";
import {
  createCertificationService,
  type CertificationService,
} from "./identity/certifications.js";
import {
  createCreatorProfileService,
  type CreatorProfileService,
} from "./identity/creator-profile.js";
import {
  createCreatorVerificationService,
  type CreatorVerificationService,
} from "./identity/creator-verification.js";
import {
  createPortfolioManager,
  type PortfolioManager,
} from "./identity/portfolio-manager.js";
import {
  createPublicPortfolioService,
  type PublicPortfolioService,
} from "./identity/public-portfolio.js";
import {
  createCatalogService,
  type CatalogService,
} from "./marketplace/catalog-base.js";
import {
  createLicenseManager,
  type LicenseManager,
} from "./marketplace/license-manager.js";
import {
  createAchievementSystem,
  type AchievementSystem,
} from "./trust/achievement-system.js";
import {
  createCreatorLevelsService,
  type CreatorLevelsService,
} from "./trust/creator-levels.js";
import {
  createRatingsService,
  type RatingsService,
} from "./trust/ratings.js";
import {
  createReputationEngine,
  type ReputationEngine,
} from "./trust/reputation-engine.js";
import {
  createReviewService,
  type ReviewService,
} from "./trust/reviews.js";
import {
  CREATOR_ECONOMY_RELEASE_FLAG,
  CREATOR_ECONOMY_SERVICE_IDS,
  CREATOR_ECONOMY_VERSION,
  type CreatorEconomyLifecycle,
} from "./types.js";
import {
  createCreatorEconomyReadiness,
  type CreatorEconomyReadiness,
  type ReadinessResult,
} from "./verification/readiness.js";

export interface CreatorEconomyFoundationOptions {
  readonly kernel?: StudioKernel;
  /** Optional Unified Creative Project for portfolio/project linking */
  readonly unifiedProject?: UnifiedCreativeProject;
  readonly seedDefaults?: boolean;
}

export interface CreatorEconomyFoundation {
  readonly version: string;
  readonly lifecycle: CreatorEconomyLifecycle;
  readonly kernel: StudioKernel;
  readonly unifiedProject?: UnifiedCreativeProject;

  readonly profiles: CreatorProfileService;
  readonly portfolio: PortfolioManager;
  readonly publicPortfolio: PublicPortfolioService;
  readonly creatorVerification: CreatorVerificationService;
  readonly certifications: CertificationService;

  readonly assetCatalog: CatalogService;
  readonly serviceCatalog: CatalogService;
  readonly pluginCatalog: CatalogService;
  readonly templateCatalog: CatalogService;
  readonly licenses: LicenseManager;

  readonly reputation: ReputationEngine;
  readonly reviews: ReviewService;
  readonly ratings: RatingsService;
  readonly levels: CreatorLevelsService;
  readonly achievements: AchievementSystem;

  readonly revenueDashboard: RevenueDashboard;
  readonly salesAnalytics: SalesAnalytics;
  readonly earningsLedger: EarningsLedger;
  readonly commission: CommissionEngine;
  readonly royalties: RoyaltyModel;
  readonly sales: SaleSimulator;

  readonly search: EconomySearch;
  readonly categories: CategoryService;
  readonly collections: EconomyCollectionService;
  readonly featured: FeaturedCreatorsService;
  readonly recommendations: RecommendationEngine;

  readonly moderation: ModerationQueue;
  readonly reporting: ReportingService;
  readonly policies: MarketplacePolicies;
  readonly fraudHooks: FraudDetectionHooks;
  readonly audit: EconomyAuditTrail;

  readonly a11y: CreatorEconomyA11y;
  readonly readiness: CreatorEconomyReadiness;

  boot(): void;
  shutdown(reason?: string): void;
  verify(): ReadinessResult;
  /** Link a portfolio item to an open unified project when available */
  addPortfolioFromUnifiedProject(input: {
    creatorId: string;
    title: string;
    assetId?: string;
    workspaceKind?: "video" | "audio" | "design";
    tags?: readonly string[];
  }): ReturnType<PortfolioManager["add"]>;
}

/**
 * Creator Economy Foundation — composition root (Release 0.5).
 * Domain architecture only: no payment gateways or real commerce.
 */
export function createCreatorEconomyFoundation(
  options: CreatorEconomyFoundationOptions = {},
): CreatorEconomyFoundation {
  const seedDefaults = options.seedDefaults !== false;
  const unifiedProject = options.unifiedProject;
  const kernel =
    options.kernel ??
    unifiedProject?.kernel ??
    createStudioKernel({ seedDefaults });
  const events: EventBus = kernel.events;

  let lifecycle: CreatorEconomyLifecycle = "created";

  const profiles = createCreatorProfileService({ events });
  const portfolio = createPortfolioManager({ events, profiles });
  const ratings = createRatingsService();
  const certifications = createCertificationService({ events, profiles });
  const creatorVerification = createCreatorVerificationService({
    events,
    profiles,
  });

  const assetCatalog = createCatalogService("asset", { events, profiles });
  const serviceCatalog = createCatalogService("service", { events, profiles });
  const pluginCatalog = createCatalogService("plugin", { events, profiles });
  const templateCatalog = createCatalogService("template", {
    events,
    profiles,
  });
  const catalogs = [
    assetCatalog,
    serviceCatalog,
    pluginCatalog,
    templateCatalog,
  ] as const;

  const licenses = createLicenseManager({ events });
  const reviews = createReviewService({ events, ratings });
  const reputation = createReputationEngine({
    profiles,
    ratings,
    certifications,
    catalogs,
  });
  const levels = createCreatorLevelsService({ reputation });
  const achievements = createAchievementSystem({ events });

  const collections = createEconomyCollectionService();
  const publicPortfolio = createPublicPortfolioService({
    profiles,
    portfolio,
    ratings,
    featuredCollectionIds: (creatorId) =>
      collections
        .list({ creatorId, featured: true })
        .map((c) => c.id),
  });

  const commission = createCommissionEngine(1500);
  const royalties = createRoyaltyModel();
  const earningsLedger = createEarningsLedger({ events });
  const salesAnalytics = createSalesAnalytics();
  const sales = createSaleSimulator({
    events,
    commission,
    ledger: earningsLedger,
    royalties,
    licenses,
    analytics: salesAnalytics,
  });
  const revenueDashboard = createRevenueDashboard({
    analytics: salesAnalytics,
    ledger: earningsLedger,
  });

  const categories = createCategoryService();
  const search = createEconomySearch({ profiles, catalogs });
  const featured = createFeaturedCreatorsService({ profiles, reputation });
  const recommendations = createRecommendationEngine({ catalogs, reviews });

  const moderation = createModerationQueue({ events });
  const reporting = createReportingService({ moderation });
  const policies = createMarketplacePolicies();
  const fraudHooks = createFraudDetectionHooks({ events });
  const audit = createEconomyAuditTrail({ events });

  const a11y = createCreatorEconomyA11y();
  const readiness = createCreatorEconomyReadiness();

  const api: CreatorEconomyFoundation = {
    version: CREATOR_ECONOMY_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    ...(unifiedProject !== undefined ? { unifiedProject } : {}),
    profiles,
    portfolio,
    publicPortfolio,
    creatorVerification,
    certifications,
    assetCatalog,
    serviceCatalog,
    pluginCatalog,
    templateCatalog,
    licenses,
    reputation,
    reviews,
    ratings,
    levels,
    achievements,
    revenueDashboard,
    salesAnalytics,
    earningsLedger,
    commission,
    royalties,
    sales,
    search,
    categories,
    collections,
    featured,
    recommendations,
    moderation,
    reporting,
    policies,
    fraudHooks,
    audit,
    a11y,
    readiness,

    boot() {
      if (lifecycle === "booted") return;
      if (kernel.lifecycle === "created") kernel.boot();
      if (unifiedProject && unifiedProject.lifecycle === "created") {
        unifiedProject.boot();
      }

      if (!kernel.featureFlags.has(CREATOR_ECONOMY_RELEASE_FLAG)) {
        kernel.featureFlags.define({
          key: CREATOR_ECONOMY_RELEASE_FLAG,
          description: "Creator Economy Foundation Release 0.5",
          defaultEnabled: true,
        });
      }
      kernel.featureFlags.set(CREATOR_ECONOMY_RELEASE_FLAG, true);

      const registerService = (id: string, factory: () => unknown): void => {
        if (!kernel.services.has(id)) {
          kernel.services.register({ id, factory, singleton: true });
        }
      };
      registerService(CREATOR_ECONOMY_SERVICE_IDS.foundation, () => api);
      registerService(CREATOR_ECONOMY_SERVICE_IDS.profiles, () => profiles);
      registerService(
        CREATOR_ECONOMY_SERVICE_IDS.revenueDashboard,
        () => revenueDashboard,
      );

      if (!kernel.health.listComponents().includes("creator-economy")) {
        kernel.health.register("creator-economy", () => {
          const healthy = lifecycle === "booted" || lifecycle === "created";
          return {
            componentId: "creator-economy",
            status: healthy ? "healthy" : "unhealthy",
            message: healthy ? "ok" : "not available",
            checkedAt: new Date(),
            details: { version: CREATOR_ECONOMY_VERSION, lifecycle },
          };
        });
      }

      if (seedDefaults) {
        policies.upsert({
          key: "acceptable-use",
          title: "Acceptable Use",
          body: "Listings must be original or properly licensed. No payment gateway processing in Release 0.5.",
        });
        policies.upsert({
          key: "licensing",
          title: "Licensing",
          body: "License grants are logical entitlements only until commerce is enabled.",
        });
        categories.create({ id: "cat-video", name: "Video Assets", slug: "video" });
        categories.create({ id: "cat-audio", name: "Audio Assets", slug: "audio" });
        categories.create({
          id: "cat-design",
          name: "Design Assets",
          slug: "design",
        });
        categories.create({
          id: "cat-templates",
          name: "Templates",
          slug: "templates",
        });
        categories.create({
          id: "cat-plugins",
          name: "Plugins",
          slug: "plugins",
        });
        categories.create({
          id: "cat-services",
          name: "Services",
          slug: "services",
        });
      }

      lifecycle = "booted";
      a11y.announce("Creator Economy Foundation ready");
      events.publish("creator-economy.booted", {
        version: CREATOR_ECONOMY_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle === "shutdown") return;
      lifecycle = "shutdown";
      events.publish("creator-economy.shutdown", {
        reason: reason ?? "shutdown",
      });
    },

    verify() {
      return readiness.verify(api);
    },

    addPortfolioFromUnifiedProject(input) {
      const projectId = unifiedProject?.sharedContext.get()?.projectId;
      const item = portfolio.add({
        creatorId: input.creatorId,
        title: input.title,
        ...(projectId !== undefined ? { projectId } : {}),
        ...(input.assetId !== undefined ? { assetId: input.assetId } : {}),
        ...(input.workspaceKind !== undefined
          ? { workspaceKind: input.workspaceKind }
          : {}),
        ...(input.tags !== undefined ? { tags: input.tags } : {}),
        published: true,
      });
      audit.record({
        action: "portfolio.link-unified-project",
        actorId: input.creatorId,
        targetKind: "portfolio-item",
        targetId: item.id,
        outcome: "ok",
        data: { projectId: projectId ?? null },
      });
      return item;
    },
  };

  return api;
}
