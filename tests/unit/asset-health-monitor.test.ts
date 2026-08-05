import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createHealthMonitor } from "../../src/kernel/health-monitor/health-monitor.js";
import { createAssetHealthMonitor } from "../../src/project-asset-foundation/asset-health-monitor/asset-health-monitor.js";
import { createAssetMetadataEngine } from "../../src/project-asset-foundation/asset-metadata-engine/asset-metadata-engine.js";
import { createAssetRegistry } from "../../src/project-asset-foundation/asset-registry/asset-registry.js";
import { createAssetSearchIndex } from "../../src/project-asset-foundation/asset-search-index/asset-search-index.js";
import { createAssetTagging } from "../../src/project-asset-foundation/asset-tagging/asset-tagging.js";
import { createExportQueue } from "../../src/project-asset-foundation/export-queue/export-queue.js";
import { createFolderManager } from "../../src/project-asset-foundation/folder-manager/folder-manager.js";
import { createImportQueue } from "../../src/project-asset-foundation/import-queue/import-queue.js";
import { createProjectRegistry } from "../../src/project-asset-foundation/project-registry/project-registry.js";

describe("AssetHealthMonitor", () => {
  it("registers probes with the kernel health monitor", async () => {
    const events = createEventBus();
    const kernelHealth = createHealthMonitor();
    const projects = createProjectRegistry({ events });
    const folders = createFolderManager({ projects, events });
    const assets = createAssetRegistry({ projects, folders, events });
    const metadata = createAssetMetadataEngine({ assets, events });
    const tags = createAssetTagging({ assets, events });
    const search = createAssetSearchIndex({ assets, tags, metadata });
    const importQueue = createImportQueue({ events });
    const exportQueue = createExportQueue({ events });

    const monitor = createAssetHealthMonitor({
      kernelHealth,
      lifecycle: () => "booted",
      projects,
      assets,
      search,
      importQueue,
      exportQueue,
    });
    monitor.registerProbes();

    expect(monitor.listComponents()).toContain("project-asset-foundation");
    const local = monitor.probeLocal();
    expect(local.every((r) => r.status === "healthy")).toBe(true);

    const aggregate = await monitor.check();
    expect(aggregate.status).toBe("healthy");
    expect(
      aggregate.components.some(
        (c) => c.componentId === "project-asset-foundation",
      ),
    ).toBe(true);
  });
});
