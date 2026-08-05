import {
  createStudioKernel,
  type StudioKernel,
  type StudioKernelOptions,
} from "../kernel/studio-kernel.js";
import {
  createAccessibilityLayer,
  type AccessibilityLayer,
} from "./accessibility-layer/accessibility-layer.js";
import {
  createActivityCenter,
  type ActivityCenter,
} from "./activity-center/activity-center.js";
import {
  createCommandPalette,
  type CommandPalette,
} from "./command-palette/command-palette.js";
import {
  createDockingSystem,
  type DockingSystem,
} from "./docking-system/docking-system.js";
import {
  createGlobalNavigation,
  type GlobalNavigation,
} from "./global-navigation/global-navigation.js";
import {
  createKeyboardShortcutEngine,
  type KeyboardShortcutEngine,
} from "./keyboard-shortcut-engine/keyboard-shortcut-engine.js";
import {
  createLayoutEngine,
  type LayoutEngine,
} from "./layout-engine/layout-engine.js";
import {
  createMultiWorkspaceSupport,
  type MultiWorkspaceSupport,
} from "./multi-workspace/multi-workspace.js";
import {
  createNotificationCenter,
  type NotificationCenter,
} from "./notification-center/notification-center.js";
import {
  createPanelManager,
  type PanelManager,
} from "./panel-manager/panel-manager.js";
import {
  createPreferencesSystem,
  type PreferencesSystem,
} from "./preferences-system/preferences-system.js";
import {
  createResponsiveDockLayout,
  type ResponsiveDockLayout,
} from "./responsive-dock-layout/responsive-dock-layout.js";
import { createStatusBar, type StatusBar } from "./status-bar/status-bar.js";
import {
  createThemeManager,
  type ThemeManager,
} from "./theme-manager/theme-manager.js";
import {
  WORKSPACE_FRAMEWORK_VERSION,
  WORKSPACE_SERVICE_IDS,
  type WorkspaceFrameworkLifecycle,
} from "./types.js";
import {
  createWindowManager,
  type WindowManager,
} from "./window-manager/window-manager.js";
import {
  createWorkspaceManager,
  type WorkspaceManager,
} from "./workspace-manager/workspace-manager.js";

export interface StudioShellOptions {
  readonly kernel?: StudioKernel;
  readonly kernelOptions?: StudioKernelOptions;
  readonly seedDefaults?: boolean;
}

export interface StudioShell {
  readonly version: string;
  readonly lifecycle: WorkspaceFrameworkLifecycle;
  readonly kernel: StudioKernel;
  readonly navigation: GlobalNavigation;
  readonly workspaces: WorkspaceManager;
  readonly multiWorkspace: MultiWorkspaceSupport;
  readonly layout: LayoutEngine;
  readonly docking: DockingSystem;
  readonly dockLayout: ResponsiveDockLayout;
  readonly statusBar: StatusBar;
  readonly panels: PanelManager;
  readonly windows: WindowManager;
  readonly commands: CommandPalette;
  readonly notifications: NotificationCenter;
  readonly activity: ActivityCenter;
  readonly shortcuts: KeyboardShortcutEngine;
  readonly preferences: PreferencesSystem;
  readonly theme: ThemeManager;
  readonly accessibility: AccessibilityLayer;
  boot(): void;
  shutdown(reason?: string): void;
}

/**
 * Studio Shell — composition root that boots kernel + workspace framework.
 */
export function createStudioShell(
  options: StudioShellOptions = {},
): StudioShell {
  const seedDefaults = options.seedDefaults !== false;
  const ownsKernel = options.kernel === undefined;
  const kernel = options.kernel ?? createStudioKernel(options.kernelOptions);

  const navigation = createGlobalNavigation({
    navigation: kernel.navigation,
    events: kernel.events,
  });
  const workspaces = createWorkspaceManager({
    registry: kernel.workspaces,
    events: kernel.events,
  });
  const multiWorkspace = createMultiWorkspaceSupport({
    workspaceManager: workspaces,
    events: kernel.events,
  });
  const layout = createLayoutEngine({ events: kernel.events });
  const docking = createDockingSystem({ events: kernel.events });
  const panels = createPanelManager({ events: kernel.events });
  const windows = createWindowManager({ events: kernel.events });
  const commands = createCommandPalette({ events: kernel.events });
  const notifications = createNotificationCenter({ events: kernel.events });
  const activity = createActivityCenter({ events: kernel.events });
  const shortcuts = createKeyboardShortcutEngine({
    commands,
    events: kernel.events,
  });
  const preferences = createPreferencesSystem({
    config: kernel.config,
    events: kernel.events,
  });
  const theme = createThemeManager({ events: kernel.events });
  const accessibility = createAccessibilityLayer({
    preferences,
    events: kernel.events,
  });
  const dockLayout = createResponsiveDockLayout({
    docking,
    panels,
    preferences,
    events: kernel.events,
  });
  const statusBar = createStatusBar({ events: kernel.events });

  let lifecycle: WorkspaceFrameworkLifecycle = "created";

  const shell: StudioShell = {
    version: WORKSPACE_FRAMEWORK_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    navigation,
    workspaces,
    multiWorkspace,
    layout,
    docking,
    dockLayout,
    statusBar,
    panels,
    windows,
    commands,
    notifications,
    activity,
    shortcuts,
    preferences,
    theme,
    accessibility,

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Studio shell already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error("Studio shell has been shut down; create a new instance");
      }

      if (kernel.lifecycle === "created") {
        kernel.boot();
      } else if (kernel.lifecycle === "shutdown") {
        throw new Error("Cannot boot shell against a shut-down kernel");
      }

      registerFrameworkServices(kernel, shell);
      registerHealthProbes(kernel, shell);

      if (seedDefaults) {
        seedShellDefaults(shell);
      }

      wireActivityBridges(shell);

      lifecycle = "booted";
      kernel.events.publish("shell.booted", {
        version: WORKSPACE_FRAMEWORK_VERSION,
      });
      activity.record({
        kind: "system",
        summary: "Studio shell booted",
        details: { version: WORKSPACE_FRAMEWORK_VERSION },
      });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Studio shell is not booted");
      }
      kernel.events.publish(
        "shell.shutdown",
        reason ? { reason } : {},
      );
      activity.record({
        kind: "system",
        summary: "Studio shell shutdown",
        ...(reason !== undefined ? { details: { reason } } : {}),
      });
      notifications.clear();
      activity.clear();
      lifecycle = "shutdown";
      if (ownsKernel && kernel.lifecycle === "booted") {
        kernel.shutdown(reason);
      }
    },
  };

  return shell;
}

function registerFrameworkServices(
  kernel: StudioKernel,
  shell: StudioShell,
): void {
  const registrations: Array<[string, () => unknown]> = [
    [WORKSPACE_SERVICE_IDS.framework, () => shell],
    [WORKSPACE_SERVICE_IDS.navigation, () => shell.navigation],
    [WORKSPACE_SERVICE_IDS.workspaceManager, () => shell.workspaces],
    [WORKSPACE_SERVICE_IDS.multiWorkspace, () => shell.multiWorkspace],
    [WORKSPACE_SERVICE_IDS.layout, () => shell.layout],
    [WORKSPACE_SERVICE_IDS.docking, () => shell.docking],
    [WORKSPACE_SERVICE_IDS.dockLayout, () => shell.dockLayout],
    [WORKSPACE_SERVICE_IDS.statusBar, () => shell.statusBar],
    [WORKSPACE_SERVICE_IDS.panels, () => shell.panels],
    [WORKSPACE_SERVICE_IDS.windows, () => shell.windows],
    [WORKSPACE_SERVICE_IDS.commands, () => shell.commands],
    [WORKSPACE_SERVICE_IDS.notifications, () => shell.notifications],
    [WORKSPACE_SERVICE_IDS.activity, () => shell.activity],
    [WORKSPACE_SERVICE_IDS.shortcuts, () => shell.shortcuts],
    [WORKSPACE_SERVICE_IDS.preferences, () => shell.preferences],
    [WORKSPACE_SERVICE_IDS.theme, () => shell.theme],
    [WORKSPACE_SERVICE_IDS.accessibility, () => shell.accessibility],
  ];

  for (const [id, factory] of registrations) {
    if (!kernel.services.has(id)) {
      kernel.services.register({ id, factory, singleton: true });
      kernel.events.publish("service.registered", { serviceId: id });
    }
  }
}

function registerHealthProbes(kernel: StudioKernel, shell: StudioShell): void {
  const probes: Array<[string, () => boolean]> = [
    ["workspace-framework", () => shell.lifecycle === "booted" || shell.lifecycle === "created"],
    ["workspace-manager", () => typeof shell.workspaces.list === "function"],
    ["multi-workspace", () => typeof shell.multiWorkspace.listOpen === "function"],
    ["layout-engine", () => typeof shell.layout.ensure === "function"],
    ["command-palette", () => typeof shell.commands.filter === "function"],
    ["dock-layout", () => typeof shell.dockLayout.resolve === "function"],
    ["status-bar", () => typeof shell.statusBar.snapshot === "function"],
    ["theme-manager", () => typeof shell.theme.list === "function"],
    ["accessibility-layer", () => typeof shell.accessibility.announce === "function"],
  ];

  for (const [id, ok] of probes) {
    if (!kernel.health.listComponents().includes(id)) {
      kernel.health.register(id, () => {
        const healthy = ok();
        return {
          componentId: id,
          status: healthy ? "healthy" : "unhealthy",
          message: healthy ? "ok" : "check failed",
          checkedAt: new Date(),
          details: { shellLifecycle: shell.lifecycle },
        };
      });
    }
  }
}

function seedShellDefaults(shell: StudioShell): void {
  if (!shell.preferences.has("shell.commandPalette.enabled")) {
    shell.preferences.define({
      key: "shell.commandPalette.enabled",
      description: "Enable command palette",
      defaultValue: true,
      category: "shell",
    });
  }

  if (!shell.theme.get("studio-light")) {
    shell.theme.register({
      id: "studio-light",
      name: "Studio Light",
      base: "light",
      tokens: {
        "color.bg": "#f7f7f5",
        "color.fg": "#1a1a1a",
        "color.accent": "#0b6e4f",
        "color.border": "#d0d0cc",
      },
    });
  }

  if (!shell.theme.get("studio-dark")) {
    shell.theme.register({
      id: "studio-dark",
      name: "Studio Dark",
      base: "dark",
      tokens: {
        "color.bg": "#121212",
        "color.fg": "#f0f0f0",
        "color.accent": "#3dd68c",
        "color.border": "#333333",
      },
    });
  }

  if (!shell.windows.get("main")) {
    shell.windows.register({
      id: "main",
      title: "Arjun Automation Studio",
      kind: "main",
    });
    shell.windows.open("main");
    shell.windows.focus("main");
  }

  if (!shell.commands.get("shell.toggleCommandPalette")) {
    shell.commands.register({
      id: "shell.toggleCommandPalette",
      title: "Toggle Command Palette",
      category: "shell",
      keywords: ["command", "palette", "fuzzy"],
      handler: () => {
        shell.activity.record({
          kind: "command",
          summary: "Toggled command palette",
        });
      },
    });
  }

  if (!shell.commands.get("shell.switchWorkspace")) {
    shell.commands.register({
      id: "shell.switchWorkspace",
      title: "Switch Workspace",
      category: "workspace",
      keywords: ["workspace", "switch"],
      handler: () => {
        /* UI binds active selection; headless no-op placeholder */
      },
    });
  }

  if (!shell.shortcuts.get("cmd.palette")) {
    shell.shortcuts.bind({
      id: "cmd.palette",
      chord: "Ctrl+Shift+P",
      commandId: "shell.toggleCommandPalette",
    });
  }

  if (!shell.kernel.featureFlags.has("workspace.framework")) {
    shell.kernel.featureFlags.define({
      key: "workspace.framework",
      description: "Workspace Framework (Sprint 12) enabled",
      defaultEnabled: true,
    });
  }
}

function wireActivityBridges(shell: StudioShell): void {
  shell.kernel.events.subscribe("workspace.switched", (payload) => {
    shell.activity.record({
      kind: "workspace",
      summary: `Switched workspace to ${payload.toId}`,
      workspaceId: payload.toId,
      details: {
        toId: payload.toId,
        ...(payload.fromId !== undefined ? { fromId: payload.fromId } : {}),
      },
    });
  });

  shell.kernel.events.subscribe("navigation.activated", (payload) => {
    shell.activity.record({
      kind: "navigation",
      summary: `Navigated to ${payload.nodeId}`,
      details: { nodeId: payload.nodeId, regionId: payload.regionId },
    });
  });

  shell.kernel.events.subscribe("command.executed", (payload) => {
    shell.activity.record({
      kind: "command",
      summary: `Executed ${payload.commandId}`,
      details: { commandId: payload.commandId },
    });
  });
}
