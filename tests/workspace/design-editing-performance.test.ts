import { describe, expect, it } from "vitest";
import { createDesignWorkspace } from "../../src/design-editing/design-editing-workspace.js";

describe("Design workspace performance benchmarks", () => {
  it("creates 2k nodes and runs guide/snap/export under budget", () => {
    const de = createDesignWorkspace();
    de.boot();
    de.foundation.projects.create({ id: "p1", name: "Perf Design" });
    de.openSession({
      sessionId: "s-perf",
      workspaceId: "de-perf",
      projectId: "p1",
      documentId: "doc-perf",
    });

    const count = 2_000;
    const t0 = performance.now();
    for (let i = 0; i < count; i++) {
      de.document.addNode({
        id: `n${i}`,
        kind: "rect",
        x: (i % 100) * 20,
        y: Math.floor(i / 100) * 20,
        width: 16,
        height: 16,
      });
    }
    const placeMs = performance.now() - t0;
    expect(de.document.nodeCount()).toBeGreaterThan(count);
    expect(placeMs).toBeLessThan(5_000);

    const t1 = performance.now();
    for (let i = 0; i < 500; i++) {
      de.smartGuides.propose({
        x: i,
        y: i,
        width: 20,
        height: 20,
        excludeIds: [`n${i}`],
      });
      de.snapping.snapPoint({ x: i + 3, y: i + 5 });
    }
    const guideMs = performance.now() - t1;
    expect(guideMs).toBeLessThan(8_000);

    const t2 = performance.now();
    de.autosave.saveNow("perf");
    const svg = de.exportPresets.serializeSvg();
    const saveMs = performance.now() - t2;
    expect(svg.length).toBeGreaterThan(100);
    expect(saveMs).toBeLessThan(3_000);
  });
});
