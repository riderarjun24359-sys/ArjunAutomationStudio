import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import { createStudioKernel } from "../kernel/studio-kernel.js";
import type { StudioShell } from "../workspace/studio-shell.js";
import {
  createArchiveSystem,
  type ArchiveSystem,
} from "./archive-system/archive-system.js";
import {
  createAssetHealthMonitor,
  type AssetHealthMonitor,
} from "./asset-health-monitor/asset-health-monitor.js";
import {
  createAssetMetadataEngine,
  type AssetMetadataEngine,
} from "./asset-metadata-engine/asset-metadata-engine.js";
import {
  createAssetRegistry,
  type AssetRegistry,
} from "./asset-registry/asset-registry.js";
import {
  createAssetSearchIndex,
  type AssetSearchIndex,
} from "./asset-search-index/asset-search-index.js";
import {
  createAssetTagging,
  type AssetTagging,
} from "./asset-tagging/asset-tagging.js";
import {
  createCollections,
  type Collections,
} from "./collections/collections.js";
import {
  createExportQueue,
  type ExportQueue,
} from "./export-queue/export-queue.js";
import {
  createFavorites,
  type Favorites,
} from "./favorites/favorites.js";
import {
  createFolderManager,
  type FolderManager,
} from "./folder-manager/folder-manager.js";
import {
  createImportQueue,
  type ImportQueue,
} from "./import-queue/import-queue.js";
import {
  createProjectRegistry,
  type ProjectRegistry,
} from "./project-registry/project-registry.js";
import {
  createRecentFiles,
  type RecentFiles,
} from "./recent-files/recent-files.js";
import {
  FOUNDATION_SERVICE_IDS,
  PROJECT_ASSET_FOUNDATION_VERSION,
  type FoundationLifecycle,
} from "./types.js";
import {
  createVersionHistory,
  type VersionHistory,
} from "./version-history/version-history.js";
import {
  createWorkspaceProjects,
  type WorkspaceProjects,
} from "./workspace-projects/workspace-projects.js";

export interface ProjectAssetFoundationOptions {
  readonly kernel?: StudioKernel;
  /** When provided, workspace project links validate against shell workspaces */
  readonly shell?: StudioShell;
  readonly seedDefaults?: boolean;
}

export interface ProjectAssetFoundation {
  readonly version: string;
  readonly lifecycle: FoundationLifecycle;
  readonly kernel: StudioKernel;
  readonly projects: ProjectRegistry;
  readonly workspaceProjects: WorkspaceProjects;
  readonly folders: FolderManager;
  readonly assets: AssetRegistry;
  readonly metadata: AssetMetadataEngine;
  readonly tags: AssetTagging;
  readonly search: AssetSearchIndex;
  readonly versions: VersionHistory;
  readonly importQueue: ImportQueue;
  readonly exportQueue: ExportQueue;
  readonly recentFiles: RecentFiles;
  readonly favorites: Favorites;
  readonly collections: Collections;
  readonly archive: ArchiveSystem;
  readonly healthMonitor: AssetHealthMonitor;
  boot(): void;
  shutdown(reason?: string): void;
}

/**
 * Project & Asset Foundation — composition root for Sprint 13 modules.
 */
export function createProjectAssetFoundation(
  options: ProjectAssetFoundationOptions = {},
): ProjectAssetFoundation {
  const seedDefaults = options.seedDefaults !== false;
  const ownsKernel = options.kernel === undefined && options.shell === undefined;
  const kernel =
    options.shell?.kernel ?? options.kernel ?? createStudioKernel();
  const shell = options.shell;
  const events: EventBus = kernel.events;

  const projects = createProjectRegistry({ events });
  const folders = createFolderManager({ projects, events });
  const assets = createAssetRegistry({ projects, folders, events });
  const metadata = createAssetMetadataEngine({ assets, events });
  const tags = createAssetTagging({ assets, events });
  const search = createAssetSearchIndex({ assets, tags, metadata });
  const versions = createVersionHistory({ assets, events });
  const importQueue = createImportQueue({ events });
  const exportQueue = createExportQueue({ events });
  const recentFiles = createRecentFiles({ assets, events });
  const favorites = createFavorites({ assets, events });
  const collections = createCollections({ assets, events });
  const archive = createArchiveSystem({ projects, assets, events });
  const workspaceProjects = createWorkspaceProjects({
    projects,
    events,
    ...(shell !== undefined
      ? { workspaceExists: (id: string) => shell.workspaces.has(id) }
      : {}),
  });

  let lifecycle: FoundationLifecycle = "created";

  const healthMonitor = createAssetHealthMonitor({
    kernelHealth: kernel.health,
    lifecycle: () => lifecycle,
    projects,
    assets,
    search,
    importQueue,
    exportQueue,
  });

  const foundation: ProjectAssetFoundation = {
    version: PROJECT_ASSET_FOUNDATION_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    projects,
    workspaceProjects,
    folders,
    assets,
    metadata,
    tags,
    search,
    versions,
    importQueue,
    exportQueue,
    recentFiles,
    favorites,
    collections,
    archive,
    healthMonitor,

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Project & Asset Foundation already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error(
          "Project & Asset Foundation has been shut down; create a new instance",
        );
      }

      if (kernel.lifecycle === "created") {
        kernel.boot();
      } else if (kernel.lifecycle === "shutdown") {
        throw new Error("Cannot boot foundation against a shut-down kernel");
      }

      if (shell && shell.lifecycle === "created") {
        shell.boot();
      }

      registerServices(kernel, foundation);
      healthMonitor.registerProbes();
      wireSearchIndex(foundation);
      if (seedDefaults) {
        seedFoundationDefaults(kernel);
      }

      lifecycle = "booted";
      events.publish("foundation.booted", {
        version: PROJECT_ASSET_FOUNDATION_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Project & Asset Foundation is not booted");
      }
      events.publish(
        "foundation.shutdown",
        reason ? { reason } : {},
      );
      projects.clear();
      workspaceProjects.clear();
      folders.clear();
      assets.clear();
      metadata.clear();
      tags.clear();
      search.clear();
      versions.clear();
      importQueue.clear();
      exportQueue.clear();
      recentFiles.clear();
      favorites.clear();
      collections.clear();
      archive.clear();
      lifecycle = "shutdown";
      if (ownsKernel && kernel.lifecycle === "booted") {
        kernel.shutdown(reason);
      }
    },
  };

  return foundation;
}

function registerServices(
  kernel: StudioKernel,
  foundation: ProjectAssetFoundation,
): void {
  const registrations: Array<[string, () => unknown]> = [
    [FOUNDATION_SERVICE_IDS.foundation, () => foundation],
    [FOUNDATION_SERVICE_IDS.projects, () => foundation.projects],
    [
      FOUNDATION_SERVICE_IDS.workspaceProjects,
      () => foundation.workspaceProjects,
    ],
    [FOUNDATION_SERVICE_IDS.folders, () => foundation.folders],
    [FOUNDATION_SERVICE_IDS.assets, () => foundation.assets],
    [FOUNDATION_SERVICE_IDS.metadata, () => foundation.metadata],
    [FOUNDATION_SERVICE_IDS.tags, () => foundation.tags],
    [FOUNDATION_SERVICE_IDS.search, () => foundation.search],
    [FOUNDATION_SERVICE_IDS.versions, () => foundation.versions],
    [FOUNDATION_SERVICE_IDS.importQueue, () => foundation.importQueue],
    [FOUNDATION_SERVICE_IDS.exportQueue, () => foundation.exportQueue],
    [FOUNDATION_SERVICE_IDS.recentFiles, () => foundation.recentFiles],
    [FOUNDATION_SERVICE_IDS.favorites, () => foundation.favorites],
    [FOUNDATION_SERVICE_IDS.collections, () => foundation.collections],
    [FOUNDATION_SERVICE_IDS.archive, () => foundation.archive],
    [FOUNDATION_SERVICE_IDS.health, () => foundation.healthMonitor],
  ];

  for (const [id, factory] of registrations) {
    if (!kernel.services.has(id)) {
      kernel.services.register({ id, factory, singleton: true });
      kernel.events.publish("service.registered", { serviceId: id });
    }
  }
}

function wireSearchIndex(foundation: ProjectAssetFoundation): void {
  const { search, kernel } = foundation;
  const reindex = (assetId: string) => {
    search.indexAsset(assetId);
  };

  kernel.events.subscribe("asset.registered", (p) => reindex(p.assetId));
  kernel.events.subscribe("asset.updated", (p) => reindex(p.assetId));
  kernel.events.subscribe("asset.tagged", (p) => reindex(p.assetId));
  kernel.events.subscribe("asset.untagged", (p) => reindex(p.assetId));
  kernel.events.subscribe("asset.metadata.changed", (p) => reindex(p.assetId));
  kernel.events.subscribe("asset.archived", (p) => reindex(p.assetId));
  kernel.events.subscribe("asset.restored", (p) => reindex(p.assetId));
}

function seedFoundationDefaults(kernel: StudioKernel): void {
  if (!kernel.featureFlags.has("project-asset.foundation")) {
    kernel.featureFlags.define({
      key: "project-asset.foundation",
      description: "Project & Asset Foundation (Sprint 13) enabled",
      defaultEnabled: true,
    });
  }
}
