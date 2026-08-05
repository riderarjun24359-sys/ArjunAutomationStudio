import { describe, expect, it } from "vitest";
import { createUnifiedCreativeProject } from "../../src/unified-creative-project/unified-creative-project.js";

describe("Unified Creative Project Release 0.4 integration", () => {
  it("boots shared foundations and registers release services", async () => {
    const ucp = createUnifiedCreativeProject();
    ucp.boot();

    expect(ucp.lifecycle).toBe("booted");
    expect(ucp.version).toBe("0.4.0");
    expect(ucp.video.lifecycle).toBe("booted");
    expect(ucp.audio.lifecycle).toBe("booted");
    expect(ucp.design.lifecycle).toBe("booted");
    expect(
      ucp.kernel.featureFlags.isEnabled("unified-creative-project.release.0.4"),
    ).toBe(true);
    expect(ucp.kernel.services.has("unified-creative-project.project")).toBe(
      true,
    );

    const health = await ucp.kernel.checkHealth();
    expect(
      health.components.some(
        (c) => c.componentId === "unified-creative-project",
      ),
    ).toBe(true);
  });

  it("opens one project and attaches all workspaces with shared context", () => {
    const ucp = createUnifiedCreativeProject();
    ucp.boot();
    ucp.openProject({
      projectId: "film-01",
      projectName: "Film One",
      actorId: "director",
    });

    const attached = ucp.attachAllWorkspaces();
    expect(attached).toEqual(
      expect.arrayContaining(["video", "audio", "design"]),
    );
    expect(ucp.sharedContext.get()?.projectId).toBe("film-01");

    ucp.openAllWorkspaceSessions();
    expect(ucp.navigation.list()).toHaveLength(3);
    ucp.navigation.goTo("design");
    expect(ucp.navigation.current()?.kind).toBe("design");

    const verify = ucp.verify();
    expect(verify.ok).toBe(true);
  });
});
