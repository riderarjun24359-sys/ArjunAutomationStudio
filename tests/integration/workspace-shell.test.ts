import { describe, expect, it, vi } from "vitest";
import { createStudioShell } from "../../src/workspace/studio-shell.js";

describe("Studio Shell integration", () => {
  it("boots kernel + workspace framework services", async () => {
    const shell = createStudioShell();
    const onShellBoot = vi.fn();
    const onKernelBoot = vi.fn();
    shell.kernel.events.subscribe("shell.booted", onShellBoot);
    shell.kernel.events.subscribe("kernel.booted", onKernelBoot);

    shell.boot();

    expect(shell.lifecycle).toBe("booted");
    expect(shell.kernel.lifecycle).toBe("booted");
    expect(onKernelBoot).toHaveBeenCalled();
    expect(onShellBoot).toHaveBeenCalledWith({ version: shell.version });
    expect(shell.kernel.modules.get("M0")?.capabilities.some(
      (c) => c.id === "workspace-framework",
    )).toBe(true);
    expect(shell.kernel.services.has("workspace.framework")).toBe(true);
    expect(shell.kernel.featureFlags.isEnabled("workspace.framework")).toBe(
      true,
    );

    const health = await shell.kernel.checkHealth();
    expect(health.status).toBe("healthy");
    expect(
      health.components.some((c) => c.componentId === "workspace-framework"),
    ).toBe(true);
  });

  it("supports multi-workspace create/open/switch", () => {
    const shell = createStudioShell();
    shell.boot();

    const switched = vi.fn();
    shell.kernel.events.subscribe("workspace.switched", switched);

    shell.workspaces.create({
      id: "org-1",
      name: "Org",
      kind: "organization",
    });
    shell.workspaces.create({
      id: "proj-a",
      name: "Project A",
      kind: "project",
      parentId: "org-1",
    });
    shell.workspaces.create({
      id: "proj-b",
      name: "Project B",
      kind: "project",
      parentId: "org-1",
    });

    shell.multiWorkspace.open("proj-a");
    shell.multiWorkspace.open("proj-b");
    shell.multiWorkspace.switchTo("proj-b");

    expect(shell.multiWorkspace.getActiveId()).toBe("proj-b");
    expect(shell.multiWorkspace.listOpen()).toHaveLength(2);
    expect(shell.multiWorkspace.recent()).toEqual(["proj-b", "proj-a"]);
    expect(switched).toHaveBeenCalled();
  });

  it("wires command palette + keyboard shortcuts", async () => {
    const shell = createStudioShell();
    shell.boot();

    const executed = vi.fn();
    const shortcut = vi.fn();
    shell.kernel.events.subscribe("command.executed", executed);
    shell.kernel.events.subscribe("shortcut.invoked", shortcut);

    const matches = shell.commands.filter("palette");
    expect(matches.some((m) => m.command.id === "shell.toggleCommandPalette")).toBe(
      true,
    );

    const binding = await shell.shortcuts.handle({
      key: "p",
      ctrl: true,
      shift: true,
    });
    expect(binding?.commandId).toBe("shell.toggleCommandPalette");
    expect(executed).toHaveBeenCalledWith({
      commandId: "shell.toggleCommandPalette",
    });
    expect(shortcut).toHaveBeenCalled();
  });

  it("supports layout, dock, and panel basics", () => {
    const shell = createStudioShell();
    shell.boot();

    shell.workspaces.create({
      id: "ws",
      name: "WS",
      kind: "project",
    });
    shell.multiWorkspace.open("ws");

    const layout = shell.layout.ensure("ws", "main");
    expect(layout.root.type).toBe("leaf");
    const leafId = layout.root.type === "leaf" ? layout.root.id : "";
    shell.layout.split("ws", leafId, "horizontal", "side");

    shell.panels.register({
      id: "explorer",
      title: "Explorer",
      workspaceId: "ws",
      slotId: "side",
    });
    shell.panels.open("ws", "explorer");
    shell.panels.focus("ws", "explorer");
    shell.docking.dock("ws", "explorer", "left", 0);

    expect(shell.panels.getFocused("ws")?.id).toBe("explorer");
    expect(shell.docking.getPlacement("ws", "explorer")?.side).toBe("left");
    expect(shell.layout.listLeaves("ws").length).toBe(2);
  });

  it("shuts down cleanly", () => {
    const shell = createStudioShell();
    shell.boot();
    const onShutdown = vi.fn();
    shell.kernel.events.subscribe("shell.shutdown", onShutdown);
    shell.shutdown("done");
    expect(onShutdown).toHaveBeenCalledWith({ reason: "done" });
    expect(shell.lifecycle).toBe("shutdown");
    expect(shell.kernel.lifecycle).toBe("shutdown");
  });
});
