/**
 * Creator Economy Foundation public API (Release 0.5).
 */

export {
  createCreatorEconomyFoundation,
  type CreatorEconomyFoundation,
  type CreatorEconomyFoundationOptions,
} from "./creator-economy-foundation.js";

export {
  createCreatorEconomyReadiness,
  type CreatorEconomyReadiness,
  type ReadinessIssue as CreatorEconomyReadinessIssue,
  type ReadinessResult as CreatorEconomyReadinessResult,
} from "./verification/readiness.js";

export {
  CREATOR_ECONOMY_RELEASE_FLAG,
  CREATOR_ECONOMY_SERVICE_IDS,
  CREATOR_ECONOMY_VERSION,
  type AchievementRecord,
  type AuditEvent,
  type CatalogItemStatus,
  type CatalogListing,
  type CreatorEconomyLifecycle,
  type CreatorLevel,
  type CreatorProfileRecord,
  type LedgerEntry,
  type LicenseGrant,
  type LicenseType,
  type ModerationItem,
  type MoneyAmount,
  type PolicyRecord,
  type PortfolioItem,
  type PublicPortfolioPage,
  type ReviewRecord,
  type SaleRecord,
  type VerificationStatus,
} from "./types.js";
