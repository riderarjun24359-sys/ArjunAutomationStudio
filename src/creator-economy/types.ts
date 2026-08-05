/**
 * Creator Economy Foundation types (Release 0.5).
 * Domain architecture only — no payment gateways or real commerce.
 */

export type CreatorEconomyLifecycle = "created" | "booted" | "shutdown";

export const CREATOR_ECONOMY_VERSION = "0.5.0";

export const CREATOR_ECONOMY_RELEASE_FLAG =
  "creator-economy.release.0.5" as const;

export const CREATOR_ECONOMY_SERVICE_IDS = {
  foundation: "creator-economy.foundation",
  profiles: "creator-economy.profiles",
  portfolio: "creator-economy.portfolio",
  publicPortfolio: "creator-economy.public-portfolio",
  verification: "creator-economy.verification",
  certifications: "creator-economy.certifications",
  assetCatalog: "creator-economy.asset-catalog",
  serviceCatalog: "creator-economy.service-catalog",
  pluginCatalog: "creator-economy.plugin-catalog",
  templateCatalog: "creator-economy.template-catalog",
  licenses: "creator-economy.licenses",
  reputation: "creator-economy.reputation",
  reviews: "creator-economy.reviews",
  ratings: "creator-economy.ratings",
  levels: "creator-economy.levels",
  achievements: "creator-economy.achievements",
  revenueDashboard: "creator-economy.revenue-dashboard",
  salesAnalytics: "creator-economy.sales-analytics",
  earningsLedger: "creator-economy.earnings-ledger",
  commission: "creator-economy.commission",
  royalties: "creator-economy.royalties",
  search: "creator-economy.search",
  categories: "creator-economy.categories",
  collections: "creator-economy.collections",
  featured: "creator-economy.featured",
  recommendations: "creator-economy.recommendations",
  moderation: "creator-economy.moderation",
  reporting: "creator-economy.reporting",
  policies: "creator-economy.policies",
  fraudHooks: "creator-economy.fraud-hooks",
  audit: "creator-economy.audit",
  a11y: "creator-economy.a11y",
  readiness: "creator-economy.readiness",
} as const;

export type CreatorLevel =
  | "newcomer"
  | "rising"
  | "established"
  | "pro"
  | "elite";

export type VerificationStatus =
  | "unverified"
  | "pending"
  | "verified"
  | "rejected"
  | "suspended";

export type CatalogItemStatus =
  | "draft"
  | "submitted"
  | "published"
  | "rejected"
  | "suspended"
  | "archived";

export type LicenseType =
  | "personal"
  | "commercial"
  | "extended"
  | "enterprise"
  | "royalty-free"
  | "editorial";

export type ModerationStatus =
  | "queued"
  | "in_review"
  | "approved"
  | "rejected"
  | "escalated";

export type LedgerEntryKind =
  | "sale"
  | "commission"
  | "royalty"
  | "refund"
  | "adjustment"
  | "payout_reserve";

export interface MoneyAmount {
  /** Minor units (e.g. cents) — ledger math only, no gateway */
  readonly amountMinor: number;
  readonly currency: string;
}

export interface CreatorProfileRecord {
  readonly id: string;
  readonly handle: string;
  readonly displayName: string;
  readonly bio?: string;
  readonly actorId: string;
  readonly level: CreatorLevel;
  readonly verificationStatus: VerificationStatus;
  readonly skills: readonly string[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface PortfolioItem {
  readonly id: string;
  readonly creatorId: string;
  readonly title: string;
  readonly description?: string;
  readonly projectId?: string;
  readonly assetId?: string;
  readonly workspaceKind?: "video" | "audio" | "design";
  readonly tags: readonly string[];
  readonly published: boolean;
  readonly createdAt: Date;
}

export interface PublicPortfolioPage {
  readonly creatorId: string;
  readonly handle: string;
  readonly displayName: string;
  readonly bio?: string;
  readonly level: CreatorLevel;
  readonly verificationStatus: VerificationStatus;
  readonly items: readonly PortfolioItem[];
  readonly featuredCollectionIds: readonly string[];
  readonly averageRating: number;
  readonly reviewCount: number;
}

export interface CatalogListing {
  readonly id: string;
  readonly creatorId: string;
  readonly title: string;
  readonly description?: string;
  readonly categoryId?: string;
  readonly tags: readonly string[];
  readonly status: CatalogItemStatus;
  readonly priceMinor: number;
  readonly currency: string;
  readonly licenseTypes: readonly LicenseType[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly publishedAt?: Date;
}

export interface LicenseGrant {
  readonly id: string;
  readonly listingId: string;
  readonly buyerActorId: string;
  readonly creatorId: string;
  readonly licenseType: LicenseType;
  readonly grantedAt: Date;
  /** Logical entitlement only — not a payment confirmation */
  readonly entitlementRef: string;
}

export interface ReviewRecord {
  readonly id: string;
  readonly listingId: string;
  readonly creatorId: string;
  readonly reviewerActorId: string;
  readonly rating: number;
  readonly body?: string;
  readonly createdAt: Date;
}

export interface AchievementRecord {
  readonly id: string;
  readonly creatorId: string;
  readonly code: string;
  readonly title: string;
  readonly earnedAt: Date;
}

export interface LedgerEntry {
  readonly id: string;
  readonly creatorId: string;
  readonly kind: LedgerEntryKind;
  readonly amount: MoneyAmount;
  readonly listingId?: string;
  readonly saleId?: string;
  readonly note?: string;
  readonly createdAt: Date;
}

export interface SaleRecord {
  readonly id: string;
  readonly listingId: string;
  readonly creatorId: string;
  readonly buyerActorId: string;
  readonly gross: MoneyAmount;
  readonly commission: MoneyAmount;
  readonly net: MoneyAmount;
  readonly createdAt: Date;
  /** Simulated / logical sale — no payment processor */
  readonly simulated: true;
}

export interface ModerationItem {
  readonly id: string;
  readonly targetKind: "listing" | "review" | "profile" | "report";
  readonly targetId: string;
  readonly reason: string;
  readonly status: ModerationStatus;
  readonly reporterActorId?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly decisionNote?: string;
}

export interface PolicyRecord {
  readonly id: string;
  readonly key: string;
  readonly title: string;
  readonly body: string;
  readonly version: number;
  readonly active: boolean;
  readonly updatedAt: Date;
}

export interface AuditEvent {
  readonly id: string;
  readonly action: string;
  readonly actorId: string;
  readonly targetKind: string;
  readonly targetId: string;
  readonly outcome: string;
  readonly createdAt: Date;
  readonly data?: Readonly<Record<string, unknown>>;
}
