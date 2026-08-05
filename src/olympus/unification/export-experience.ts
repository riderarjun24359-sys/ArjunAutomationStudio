import type { ExportQueue } from "../../project-asset-foundation/export-queue/export-queue.js";
import type { ImportQueue } from "../../project-asset-foundation/import-queue/import-queue.js";

/**
 * 10. Unified Export Experience — single export queue facade (+ import awareness).
 */
export interface UnifiedExport {
  readonly exportQueue: ExportQueue;
  readonly importQueue?: ImportQueue;
  enqueue: ExportQueue["enqueue"];
  list: ExportQueue["list"];
  start: ExportQueue["start"];
  complete: ExportQueue["complete"];
  fail: ExportQueue["fail"];
  cancel: ExportQueue["cancel"];
  pendingCount(): number;
}

export function createUnifiedExport(deps: {
  exportQueue: ExportQueue;
  importQueue?: ImportQueue;
}): UnifiedExport {
  const { exportQueue, importQueue } = deps;
  return {
    exportQueue,
    ...(importQueue !== undefined ? { importQueue } : {}),
    enqueue: (input) => exportQueue.enqueue(input),
    list: (filter) => exportQueue.list(filter),
    start: (id) => exportQueue.start(id),
    complete: (id) => exportQueue.complete(id),
    fail: (id, error) => exportQueue.fail(id, error),
    cancel: (id) => exportQueue.cancel(id),
    pendingCount() {
      return exportQueue.list({ status: "queued" }).length +
        exportQueue.list({ status: "running" }).length;
    },
  };
}
