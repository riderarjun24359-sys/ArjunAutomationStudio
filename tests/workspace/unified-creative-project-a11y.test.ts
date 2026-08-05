import { describe, expect, it } from "vitest";
import { createUnifiedCreativeProject } from "../../src/unified-creative-project/unified-creative-project.js";

describe("Unified Creative Project accessibility", () => {
  it("supports announcements, high contrast, and focus order across workspaces", () => {
    const ucp = createUnifiedCreativeProject();
    ucp.boot();
    ucp.openProject({
      projectId: "a11y-uni",
      projectName: "A11y Project",
      actorId: "editor",
    });
    expect(ucp.a11y.lastAnnouncement()).toMatch(/Opened unified project/i);

    ucp.attachAllWorkspaces();
    ucp.a11y.setHighContrast(true);
    expect(ucp.a11y.highContrast()).toBe(true);

    const order = ucp.a11y.focusOrder();
    expect(order[0]).toBe("dashboard");
    expect(order).toContain("video-workspace");
    expect(order).toContain("audio-workspace");
    expect(order).toContain("design-workspace");

    ucp.navigation.goTo("video");
    ucp.navigation.goTo("audio");
    ucp.a11y.announce("Switched to audio workspace");
    expect(ucp.a11y.lastAnnouncement()).toBe("Switched to audio workspace");
    expect(ucp.navigation.current()?.kind).toBe("audio");
  });
});
