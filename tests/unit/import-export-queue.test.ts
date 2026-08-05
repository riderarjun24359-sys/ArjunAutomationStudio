import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createExportQueue } from "../../src/project-asset-foundation/export-queue/export-queue.js";
import { createImportQueue } from "../../src/project-asset-foundation/import-queue/import-queue.js";

describe("ImportQueue", () => {
  it("moves jobs through queued → running → completed", () => {
    const events = createEventBus();
    const queued = vi.fn();
    const completed = vi.fn();
    events.subscribe("import.queued", queued);
    events.subscribe("import.completed", completed);
    const queue = createImportQueue({ events });

    const job = queue.enqueue({
      id: "imp-1",
      projectId: "p1",
      sourceRef: "stub://file",
    });
    expect(job.status).toBe("queued");
    expect(queue.start("imp-1").status).toBe("running");
    expect(queue.complete("imp-1").status).toBe("completed");
    expect(queued).toHaveBeenCalledWith({ jobId: "imp-1" });
    expect(completed).toHaveBeenCalledWith({ jobId: "imp-1" });
  });

  it("fails jobs with an error", () => {
    const queue = createImportQueue({ events: createEventBus() });
    queue.enqueue({ id: "imp-2" });
    queue.start("imp-2");
    expect(queue.fail("imp-2", "boom").status).toBe("failed");
    expect(queue.get("imp-2")?.error).toBe("boom");
  });
});

describe("ExportQueue", () => {
  it("supports cancel from queued", () => {
    const events = createEventBus();
    const queue = createExportQueue({ events });
    queue.enqueue({ id: "exp-1", assetId: "a1", targetRef: "stub://out" });
    expect(queue.cancel("exp-1").status).toBe("cancelled");
  });

  it("completes export jobs", () => {
    const queue = createExportQueue({ events: createEventBus() });
    queue.enqueue({ id: "exp-2" });
    expect(queue.complete("exp-2").status).toBe("completed");
  });
});
