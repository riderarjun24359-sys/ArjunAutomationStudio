/**
 * Project & Asset Foundation public API (Sprint 13).
 */

export {
  createProjectAssetFoundation,
  type ProjectAssetFoundation,
  type ProjectAssetFoundationOptions,
} from "./foundation.js";

export {
  FOUNDATION_SERVICE_IDS,
  PROJECT_ASSET_FOUNDATION_VERSION,
  type ArchiveRecord,
  type ArchiveTargetKind,
  type AssetKind,
  type AssetRecord,
  type AssetStatus,
  type AssetVersionRecord,
  type CollectionRecord,
  type FavoriteEntry,
  type FolderRecord,
  type FoundationLifecycle,
  type ProjectRecord,
  type ProjectStatus,
  type QueueJob,
  type QueueJobStatus,
  type RecentFileEntry,
} from "./types.js";

export {
  createProjectRegistry,
  type CreateProjectInput,
  type ProjectRegistry,
  type UpdateProjectInput,
} from "./project-registry/project-registry.js";

export {
  createWorkspaceProjects,
  type WorkspaceProjectLink,
  type WorkspaceProjects,
} from "./workspace-projects/workspace-projects.js";

export {
  createFolderManager,
  type CreateFolderInput,
  type FolderManager,
} from "./folder-manager/folder-manager.js";

export {
  createAssetRegistry,
  type AssetRegistry,
  type RegisterAssetInput,
  type UpdateAssetInput,
} from "./asset-registry/asset-registry.js";

export {
  createAssetMetadataEngine,
  type AssetMetadataEngine,
  type MetadataValue,
} from "./asset-metadata-engine/asset-metadata-engine.js";

export {
  createAssetTagging,
  type AssetTagging,
} from "./asset-tagging/asset-tagging.js";

export {
  createAssetSearchIndex,
  type AssetSearchHit,
  type AssetSearchIndex,
  type AssetSearchQuery,
} from "./asset-search-index/asset-search-index.js";

export {
  createVersionHistory,
  type RecordVersionInput,
  type VersionHistory,
} from "./version-history/version-history.js";

export {
  createImportQueue,
  type EnqueueImportInput,
  type ImportQueue,
} from "./import-queue/import-queue.js";

export {
  createExportQueue,
  type EnqueueExportInput,
  type ExportQueue,
} from "./export-queue/export-queue.js";

export {
  createRecentFiles,
  type RecentFiles,
} from "./recent-files/recent-files.js";

export {
  createFavorites,
  type Favorites,
} from "./favorites/favorites.js";

export {
  createCollections,
  type Collections,
  type CreateCollectionInput,
} from "./collections/collections.js";

export {
  createArchiveSystem,
  type ArchiveInput,
  type ArchiveSystem,
} from "./archive-system/archive-system.js";

export {
  createAssetHealthMonitor,
  type AssetHealthMonitor,
  type AssetHealthMonitorDeps,
} from "./asset-health-monitor/asset-health-monitor.js";
