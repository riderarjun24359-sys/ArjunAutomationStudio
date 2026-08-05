import { describe, expect, it } from "vitest";
import { createProjectOlympus } from "../../src/olympus/index.js";

describe("Olympus workflow lifecycle", () => {
  it("boots, exports, and shuts down cleanly", () => {
    const olympus = createProjectOlympus();
    olympus.boot();
    expect(olympus.lifecycle).toBe("booted");

    const project = olympus.projects.createProject({
      id: "oly-proj-1",
      name: "Olympus Demo",
    });
    expect(project.id).toBe("oly-proj-1");

    const job = olympus.exportExperience.enqueue({
      projectId: project.id,
      targetRef: "package",
    });
    expect(olympus.exportExperience.pendingCount()).toBeGreaterThan(0);
    olympus.exportExperience.start(job.id);
    olympus.exportExperience.complete(job.id);

    olympus.shutdown("test-complete");
    expect(olympus.lifecycle).toBe("shutdown");
  });
});
