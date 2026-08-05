import { describe, expect, it } from "vitest";
import { createUnifiedCreativeProject } from "../../src/unified-creative-project/unified-creative-project.js";

describe("Unified Creative Project performance", () => {
  it("browses and links large shared asset sets within budget", () => {
    const ucp = createUnifiedCreativeProject();
    ucp.boot();
    ucp.openProject({
      projectId: "perf-uni",
      projectName: "Perf",
      actorId: "perf",
    });
    ucp.attachAllWorkspaces();

    const startCreate = performance.now();
    for (let i = 0; i < 2000; i += 1) {
      ucp.foundation.assets.register({
        id: `asset-${i}`,
        projectId: "perf-uni",
        name: `Clip ${i}`,
        kind: i % 3 === 0 ? "video" : i % 3 === 1 ? "audio" : "image",
      });
    }
    const createMs = performance.now() - startCreate;
    expect(createMs).toBeLessThan(3000);

    ucp.foundation.search.rebuild();
    const startBrowse = performance.now();
    const hits = ucp.globalAssets.browse({
      projectId: "perf-uni",
      text: "Clip 1",
      limit: 50,
    });
    const browseMs = performance.now() - startBrowse;
    expect(hits.length).toBeGreaterThan(0);
    expect(browseMs).toBeLessThan(1500);

    const startLink = performance.now();
    for (let i = 0; i < 200; i += 1) {
      ucp.crossLinks.link({
        projectId: "perf-uni",
        assetId: `asset-${i}`,
        fromWorkspace: "video",
        toWorkspace: "audio",
        role: "sync",
      });
    }
    const linkMs = performance.now() - startLink;
    expect(linkMs).toBeLessThan(500);
    expect(ucp.crossLinks.list("perf-uni")).toHaveLength(200);
  });
});
