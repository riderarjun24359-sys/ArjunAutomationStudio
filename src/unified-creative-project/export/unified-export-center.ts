import type { DeliveryPackageService } from "./delivery-packages.js";
import type { MultiFormatExportQueue } from "./multi-format-export-queue.js";
import type { DeliveryPackageRecord, UnifiedExportJob } from "../types.js";
import type { SharedProjectContext } from "../workspace-integration/shared-project-context.js";

export interface UnifiedExportCenter {
  buildAndExport(input: {
    title: string;
    assetIds: readonly string[];
    formats: readonly string[];
  }): { package: DeliveryPackageRecord; job: UnifiedExportJob };
  processQueue(): UnifiedExportJob | undefined;
  listJobs(): readonly UnifiedExportJob[];
  listPackages(): readonly DeliveryPackageRecord[];
}

export function createUnifiedExportCenter(deps: {
  packages: DeliveryPackageService;
  queue: MultiFormatExportQueue;
  context: SharedProjectContext;
}): UnifiedExportCenter {
  return {
    buildAndExport(input) {
      if (!deps.context.get()) throw new Error("No project context");
      const pkg = deps.packages.create({
        title: input.title,
        assetIds: input.assetIds,
        formats: input.formats,
      });
      const job = deps.queue.enqueue({
        formats: input.formats,
        packageId: pkg.id,
        assetIds: input.assetIds,
      });
      return { package: pkg, job };
    },

    processQueue() {
      return deps.queue.processNext();
    },

    listJobs() {
      return deps.queue.list();
    },

    listPackages() {
      return deps.packages.list();
    },
  };
}
