import { describe, expect, it } from "vitest";
import { createCreatorExperienceExcellence } from "../../src/creator-experience/index.js";

describe("Creator Experience Excellence Sprint X.3 lifecycle", () => {
  it("supports first-run → tour → beginner → productivity loop", () => {
    const cex = createCreatorExperienceExcellence();
    expect(cex.lifecycle).toBe("created");
    cex.boot();
    expect(cex.lifecycle).toBe("booted");

    cex.firstRun.start();
    cex.firstRun.advance();
    cex.firstRun.complete();
    expect(cex.firstRun.isComplete()).toBe(true);

    cex.workspaceTour.start();
    while (cex.workspaceTour.isActive()) {
      cex.workspaceTour.next();
    }
    expect(cex.workspaceTour.isComplete()).toBe(true);

    cex.beginnerMode.enable();
    expect(cex.beginnerMode.simplifiedActions().length).toBeGreaterThan(0);
    cex.beginnerMode.disable();

    cex.recentWorkHub.record({
      id: "p-1",
      title: "Campaign",
      kind: "project",
    });
    expect(cex.recentWorkHub.open("p-1")?.kind).toBe("open_recent");

    cex.favorites.toggle({
      id: "p-1",
      title: "Campaign",
      kind: "project",
    });
    expect(cex.favorites.isFavorite("p-1")).toBe(true);

    cex.smartWorkspaceSwitching.switchTo("video");
    cex.smartWorkspaceSwitching.switchTo("design");
    expect(cex.smartWorkspaceSwitching.suggestNext()).toBe("video");

    cex.shutdown();
    expect(cex.lifecycle).toBe("shutdown");
  });
});
