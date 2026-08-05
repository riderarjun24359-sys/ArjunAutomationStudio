import { describe, expect, it } from "vitest";
import { createDesignWorkspace } from "../../src/design-editing/design-editing-workspace.js";

describe("Design editing professional workflow verification", () => {
  it("runs draw → edit → libraries → persist → export pipeline", () => {
    const de = createDesignWorkspace();
    de.boot();
    de.foundation.projects.create({ id: "p1", name: "Workflow Design" });
    de.openSession({
      sessionId: "s-wf",
      workspaceId: "de-wf",
      projectId: "p1",
      documentId: "doc-wf",
    });

    const steps: string[] = [];

    de.shapes.create({
      id: "r1",
      kind: "rect",
      x: 0,
      y: 0,
      width: 120,
      height: 80,
    });
    de.shapes.create({
      id: "r2",
      kind: "rect",
      x: 200,
      y: 20,
      width: 120,
      height: 80,
    });
    de.pencil.begin("p1", { x: 0, y: 0 });
    de.pencil.strokeTo("p1", { x: 40, y: 30 });
    de.pencil.end("p1");
    steps.push("draw");

    de.alignment.align(["r1", "r2"], "center");
    de.booleanOps.apply({
      resultId: "u1",
      aId: "r1",
      bId: "r2",
      op: "intersect",
      removeSources: false,
    });
    steps.push("edit");

    de.brandKits.list();
    de.icons.list();
    de.gradients.list();
    de.patterns.list();
    de.illustrations.list();
    de.components.instantiate({
      instanceId: "card1",
      componentId: "comp-card",
      x: 20,
      y: 200,
    });
    steps.push("libraries");

    de.versions.recordSessionVersion({
      projectId: "p1",
      documentId: "doc-wf",
      label: "design-ready",
    });
    de.autosave.saveNow("workflow");
    de.recovery.checkpoint("backup", "workflow");
    steps.push("persist");

    const { job } = de.exportPresets.enqueueExport({
      presetId: "png-2x",
      projectId: "p1",
      documentId: "doc-wf",
    });
    expect(job.status).toBe("queued");
    steps.push("export");

    expect(steps).toEqual([
      "draw",
      "edit",
      "libraries",
      "persist",
      "export",
    ]);
    expect(de.verify().ok).toBe(true);
  });
});
