/**
 * Shared Project & Asset Foundation types (Sprint 13).
 * In-memory / headless only — no media processing or auth.
 */

export type FoundationLifecycle = "created" | "booted" | "shutdown";

export type ProjectStatus = "active" | "archived";

export type AssetKind =
  | "generic"
  | "document"
  | "image"
  | "audio"
  | "video"
  | "project-file"
  | "other";

export type AssetStatus = "active" | "archived";

export type QueueJobStatus =
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

export type ArchiveTargetKind = "project" | "asset";

export const PROJECT_ASSET_FOUNDATION_VERSION = "0.1.0";

export const FOUNDATION_SERVICE_IDS = {
  foundation: "project-asset.foundation",
  projects: "project-asset.projects",
  workspaceProjects: "project-asset.workspace-projects",
  folders: "project-asset.folders",
  assets: "project-asset.assets",
  metadata: "project-asset.metadata",
  tags: "project-asset.tags",
  search: "project-asset.search",
  versions: "project-asset.versions",
  importQueue: "project-asset.import-queue",
  exportQueue: "project-asset.export-queue",
  recentFiles: "project-asset.recent-files",
  favorites: "project-asset.favorites",
  collections: "project-asset.collections",
  archive: "project-asset.archive",
  health: "project-asset.health",
} as const;

export interface ProjectRecord {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly ownerId?: string;
  readonly status: ProjectStatus;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly metadata?: Readonly<Record<string, string>>;
}

export interface FolderRecord {
  readonly id: string;
  readonly projectId: string;
  readonly name: string;
  readonly parentId?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface AssetRecord {
  readonly id: string;
  readonly projectId: string;
  readonly folderId?: string;
  readonly name: string;
  readonly kind: AssetKind;
  readonly status: AssetStatus;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface AssetVersionRecord {
  readonly id: string;
  readonly assetId: string;
  readonly revision: number;
  readonly label?: string;
  readonly note?: string;
  readonly createdAt: Date;
  readonly createdBy?: string;
}

export interface QueueJob {
  readonly id: string;
  readonly kind: "import" | "export";
  readonly status: QueueJobStatus;
  readonly assetId?: string;
  readonly projectId?: string;
  readonly sourceRef?: string;
  readonly targetRef?: string;
  readonly error?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly completedAt?: Date;
}

export interface CollectionRecord {
  readonly id: string;
  readonly name: string;
  readonly scopeId: string;
  readonly description?: string;
  readonly assetIds: readonly string[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ArchiveRecord {
  readonly id: string;
  readonly targetKind: ArchiveTargetKind;
  readonly targetId: string;
  readonly archivedAt: Date;
  readonly archivedBy?: string;
  readonly reason?: string;
  readonly restoredAt?: Date;
}

export interface RecentFileEntry {
  readonly actorId: string;
  readonly assetId: string;
  readonly touchedAt: Date;
}

export interface FavoriteEntry {
  readonly actorId: string;
  readonly assetId: string;
  readonly addedAt: Date;
}
