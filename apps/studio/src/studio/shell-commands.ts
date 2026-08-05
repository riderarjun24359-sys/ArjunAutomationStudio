import type { StudioShell } from "@domain/workspace/index.js";
import type { StudioFacade, StudioSurfaceId } from "@domain/v1-production/index.js";
import { STUDIO_WORKSPACES } from "../adapters/studio-session";

/**
 * Command + shortcut wiring. Every keyboard affordance in the Forge UI is a
 * command in the shell Command Palette bound through the Keyboard Shortcut
 * Engine — React never owns a parallel keymap.
 */

export type OverlayId =
  | "command-palette"
  | "global-search"
  | "notifications"
  | "workspace-switcher";

export interface ShellCommandActions {
  openOverlay(overlay: OverlayId): void;
  toggleOverlay(overlay: OverlayId): void;
  closeOverlay(): void;
  toggleNavigator(): void;
  toggleInspector(): void;
  cycleTheme(): void;
  gotoSurface(surfaceId: StudioSurfaceId): void;
  switchWorkspace(workspaceId: string): void;
  resetLayout(): void;
}

/**
 * Mutable slot filled by the provider. The command registry is created once at
 * session boot, so handlers resolve their action lazily instead of capturing a
 * stale React closure.
 */
export const shellActions: { current: ShellCommandActions | null } = {
  current: null,
};

function run(action: (actions: ShellCommandActions) => void): () => void {
  return () => {
    const actions = shellActions.current;
    if (actions) {
      action(actions);
    }
  };
}

interface ShellCommandSpec {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: string;
  readonly keywords: readonly string[];
  readonly chords: readonly string[];
  readonly handler: () => void;
}

/** Human-readable chord for the UI, e.g. `ctrl+k` → `Ctrl K`. */
export function formatChord(chord: string): string {
  return chord
    .split("+")
    .map((part) => {
      if (part === "ctrl") return "Ctrl";
      if (part === "meta") return "⌘";
      if (part === "shift") return "Shift";
      if (part === "alt") return "Alt";
      if (part === "\\") return "\\";
      return part.length === 1 ? part.toUpperCase() : part;
    })
    .join(" ");
}

function surfaceCommands(facade: StudioFacade): readonly ShellCommandSpec[] {
  return facade.surfaces().map((surface, index) => {
    const digit = index + 1;
    return {
      id: `shell.goto.${surface.id}`,
      title: `Go to ${surface.title}`,
      description: surface.description,
      category: "navigation",
      keywords: ["go", "open", "navigate", surface.id],
      chords: digit <= 9 ? [`ctrl+${digit}`, `meta+${digit}`] : [],
      handler: run((actions) => {
        actions.gotoSurface(surface.id);
      }),
    };
  });
}

function workspaceCommands(): readonly ShellCommandSpec[] {
  return STUDIO_WORKSPACES.map((workspace) => ({
    id: `shell.workspace.${workspace.id}`,
    title: `Switch to ${workspace.name} workspace`,
    description: workspace.hint,
    category: "workspace",
    keywords: ["workspace", "switch", workspace.name.toLowerCase()],
    chords: [],
    handler: run((actions) => {
      actions.switchWorkspace(workspace.id);
    }),
  }));
}

function coreCommands(): readonly ShellCommandSpec[] {
  return [
    {
      id: "shell.openCommandPalette",
      title: "Open Command Palette",
      description: "Run any Studio command by name",
      category: "shell",
      keywords: ["command", "palette", "run", "action"],
      chords: ["ctrl+k", "meta+k"],
      handler: run((actions) => {
        actions.toggleOverlay("command-palette");
      }),
    },
    {
      id: "shell.openGlobalSearch",
      title: "Open Global Search",
      description: "Search commands, assets and navigation in one place",
      category: "shell",
      keywords: ["search", "find", "everything", "assets"],
      chords: ["ctrl+p", "meta+p", "/"],
      handler: run((actions) => {
        actions.toggleOverlay("global-search");
      }),
    },
    {
      id: "shell.openNotifications",
      title: "Open Notification Center",
      description: "Review and dismiss Studio notifications",
      category: "shell",
      keywords: ["notification", "alerts", "inbox"],
      chords: ["ctrl+shift+n", "meta+shift+n"],
      handler: run((actions) => {
        actions.toggleOverlay("notifications");
      }),
    },
    {
      id: "shell.openWorkspaceSwitcher",
      title: "Open Workspace Switcher",
      description: "Jump between Video, Audio, Design and Studio workspaces",
      category: "workspace",
      keywords: ["workspace", "switch", "project"],
      chords: ["ctrl+alt+w", "meta+alt+w"],
      handler: run((actions) => {
        actions.toggleOverlay("workspace-switcher");
      }),
    },
    {
      id: "shell.toggleNavigator",
      title: "Toggle Navigator Sidebar",
      description: "Collapse or expand the primary navigation rail",
      category: "layout",
      keywords: ["sidebar", "navigator", "collapse", "rail"],
      chords: ["ctrl+\\", "meta+\\"],
      handler: run((actions) => {
        actions.toggleNavigator();
      }),
    },
    {
      id: "shell.toggleInspector",
      title: "Toggle Inspector Panel",
      description: "Collapse or expand the inspector dock region",
      category: "layout",
      keywords: ["inspector", "panel", "properties", "dock"],
      chords: ["ctrl+alt+i", "meta+alt+i"],
      handler: run((actions) => {
        actions.toggleInspector();
      }),
    },
    {
      id: "shell.resetLayout",
      title: "Reset Dock Layout",
      description: "Restore default dock sizes for this workspace",
      category: "layout",
      keywords: ["reset", "layout", "dock", "default"],
      chords: [],
      handler: run((actions) => {
        actions.resetLayout();
      }),
    },
    {
      id: "shell.cycleTheme",
      title: "Cycle Theme",
      description: "Forge Night → Forge Day → Forge High Contrast",
      category: "appearance",
      keywords: ["theme", "dark", "light", "contrast", "appearance"],
      chords: ["ctrl+alt+t", "meta+alt+t"],
      handler: run((actions) => {
        actions.cycleTheme();
      }),
    },
  ];
}

/**
 * Registers Forge commands and their chords on the canonical registries.
 * Idempotent: existing ids and chords are left untouched.
 */
export function wireShellCommands(
  shell: StudioShell,
  facade: StudioFacade,
): void {
  const specs = [
    ...coreCommands(),
    ...surfaceCommands(facade),
    ...workspaceCommands(),
  ];

  // The shell seeds a placeholder palette toggle; point it at the real UI so
  // Ctrl+Shift+P and Ctrl+K share one command, not two.
  const seeded = shell.commands.get("shell.toggleCommandPalette");
  if (seeded) {
    shell.commands.unregister(seeded.id);
    shell.commands.register({
      ...seeded,
      handler: run((actions) => {
        actions.toggleOverlay("command-palette");
      }),
    });
  }

  for (const spec of specs) {
    if (!shell.commands.get(spec.id)) {
      shell.commands.register({
        id: spec.id,
        title: spec.title,
        description: spec.description,
        category: spec.category,
        keywords: spec.keywords,
        handler: spec.handler,
      });
    }

    spec.chords.forEach((chord, index) => {
      const bindingId = `${spec.id}#${index}`;
      if (shell.shortcuts.get(bindingId)) return;
      const normalized = shell.shortcuts.normalizeChord(chord);
      const taken = shell.shortcuts
        .list()
        .some((binding) => binding.chord === normalized);
      if (taken) return;
      shell.shortcuts.bind({
        id: bindingId,
        chord: normalized,
        commandId: spec.id,
      });
    });
  }
}

/** Primary chord registered for a command, if any. */
export function chordFor(
  shell: StudioShell,
  commandId: string,
): string | undefined {
  return shell.shortcuts.list().find((b) => b.commandId === commandId)?.chord;
}
