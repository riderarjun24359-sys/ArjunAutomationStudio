import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import type { AnnouncementPoliteness, DockLayoutSnapshot } from "@domain/workspace/index.js";
import { ADL_THEME_IDS } from "@domain/workspace/index.js";
import type { StudioSurfaceId } from "@domain/v1-production/index.js";
import {
  bootStudioSession,
  DOCK_REGION_IDS,
  STUDIO_WORKSPACES,
  type StudioSession,
} from "../adapters/studio-session";
import { useViewportWidth } from "../hooks/useViewportWidth";
import {
  usePrefersHighContrast,
  usePrefersReducedMotion,
} from "../hooks/useMediaPreference";
import { useDomainRevision } from "./useDomainRevision";
import {
  shellActions,
  wireShellCommands,
  type OverlayId,
  type ShellCommandActions,
} from "./shell-commands";

export interface StudioContextValue {
  readonly session: StudioSession;
  readonly overlay: OverlayId | null;
  readonly activeWorkspaceId: string;
  readonly themeId: string;
  readonly dock: DockLayoutSnapshot;
  readonly viewportWidth: number;
  readonly reducedMotion: boolean;
  /** Bumps whenever any subscribed domain registry changes. */
  readonly revision: number;
  readonly liveMessage: string;
  openOverlay(overlay: OverlayId): void;
  closeOverlay(): void;
  toggleOverlay(overlay: OverlayId): void;
  runCommand(commandId: string): void;
  announce(message: string, politeness?: AnnouncementPoliteness): void;
  actions: ShellCommandActions;
}

const StudioContext = createContext<StudioContextValue | null>(null);

const THEME_CYCLE: readonly string[] = [
  ADL_THEME_IDS.night,
  ADL_THEME_IDS.day,
  ADL_THEME_IDS.highContrast,
];

const WATCHED_EVENTS = [
  "workspace.switched",
  "dock-layout.changed",
  "preference.changed",
  "theme.changed",
  "notification.added",
  "notification.dismissed",
  "navigation.activated",
  "status-bar.changed",
  "panel.opened",
  "panel.closed",
  "command.executed",
  "studio-intelligence.analyzed",
  "studio-intelligence.suggestion.dismissed",
] as const;

let commandsWired = false;

export function StudioProvider({ children }: { children: ReactNode }) {
  const session = useMemo(() => bootStudioSession(), []);
  const { shell, facade } = session;
  const navigate = useNavigate();

  const [overlay, setOverlay] = useState<OverlayId | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  const revision = useDomainRevision(shell.kernel.events, WATCHED_EVENTS);
  const viewportWidth = useViewportWidth();
  const systemReducedMotion = usePrefersReducedMotion();
  const systemHighContrast = usePrefersHighContrast();

  if (!commandsWired) {
    wireShellCommands(shell, facade);
    commandsWired = true;
  }

  const activeWorkspaceId = useMemo(() => {
    void revision;
    return shell.multiWorkspace.getActiveId() ?? STUDIO_WORKSPACES[0]?.id ?? "";
  }, [revision, shell]);

  const themeId = useMemo(() => {
    void revision;
    return shell.theme.getActiveId() ?? ADL_THEME_IDS.night;
  }, [revision, shell]);

  const dock = useMemo(
    () => shell.dockLayout.resolve(activeWorkspaceId, viewportWidth),
    // `revision` participates because collapse/size live in the preferences
    // registry rather than in React state.
    [shell, activeWorkspaceId, viewportWidth, revision],
  );

  const reducedMotion =
    systemReducedMotion || shell.accessibility.getPreferences().reduceMotion;

  const announce = useCallback(
    (message: string, politeness: AnnouncementPoliteness = "polite") => {
      shell.accessibility.announce(message, politeness);
      setLiveMessage(message);
    },
    [shell],
  );

  const openOverlay = useCallback((next: OverlayId) => {
    setOverlay(next);
  }, []);

  const closeOverlay = useCallback(() => {
    setOverlay(null);
  }, []);

  const toggleOverlay = useCallback((next: OverlayId) => {
    setOverlay((current) => (current === next ? null : next));
  }, []);

  const runCommand = useCallback(
    (commandId: string) => {
      void shell.commands.execute(commandId).catch(() => {
        shell.notifications.notify({
          title: "Command failed",
          body: `“${commandId}” could not complete. Your work is unchanged.`,
          level: "error",
          source: "command-palette",
        });
      });
    },
    [shell],
  );

  const gotoSurface = useCallback(
    (surfaceId: StudioSurfaceId) => {
      const surface = facade.surface(surfaceId);
      if (!surface) return;
      navigate(surface.path);
      setOverlay(null);
    },
    [facade, navigate],
  );

  const switchWorkspace = useCallback(
    (workspaceId: string) => {
      if (!shell.workspaces.has(workspaceId)) return;
      shell.multiWorkspace.switchTo(workspaceId);
      const target = STUDIO_WORKSPACES.find((w) => w.id === workspaceId);
      if (target) {
        navigate(target.route);
        announce(`${target.name} workspace active`);
      }
      setOverlay(null);
    },
    [announce, navigate, shell],
  );

  const toggleNavigator = useCallback(() => {
    const collapsed = shell.dockLayout.toggleCollapsed(
      activeWorkspaceId,
      DOCK_REGION_IDS.navigator,
    );
    announce(collapsed ? "Navigator collapsed" : "Navigator expanded");
  }, [activeWorkspaceId, announce, shell]);

  const toggleInspector = useCallback(() => {
    const collapsed = shell.dockLayout.toggleCollapsed(
      activeWorkspaceId,
      DOCK_REGION_IDS.inspector,
    );
    announce(collapsed ? "Inspector collapsed" : "Inspector expanded");
  }, [activeWorkspaceId, announce, shell]);

  const resetLayout = useCallback(() => {
    shell.dockLayout.reset(activeWorkspaceId);
    announce("Dock layout reset to defaults");
  }, [activeWorkspaceId, announce, shell]);

  const cycleTheme = useCallback(() => {
    const current = shell.theme.getActiveId() ?? ADL_THEME_IDS.night;
    const index = THEME_CYCLE.indexOf(current);
    const next = THEME_CYCLE[(index + 1) % THEME_CYCLE.length];
    if (!next) return;
    const applied = shell.theme.setActive(next);
    announce(`${applied.name} theme active`);
  }, [announce, shell]);

  const actions = useMemo<ShellCommandActions>(
    () => ({
      openOverlay,
      toggleOverlay,
      closeOverlay,
      toggleNavigator,
      toggleInspector,
      cycleTheme,
      gotoSurface,
      switchWorkspace,
      resetLayout,
    }),
    [
      closeOverlay,
      cycleTheme,
      gotoSurface,
      openOverlay,
      resetLayout,
      switchWorkspace,
      toggleInspector,
      toggleNavigator,
      toggleOverlay,
    ],
  );

  useEffect(() => {
    shellActions.current = actions;
    return () => {
      if (shellActions.current === actions) {
        shellActions.current = null;
      }
    };
  }, [actions]);

  // High contrast requested by the OS switches to the ADL HC theme once.
  useEffect(() => {
    if (systemHighContrast && shell.theme.getActiveId() !== ADL_THEME_IDS.highContrast) {
      shell.theme.setActive(ADL_THEME_IDS.highContrast);
    }
  }, [shell, systemHighContrast]);

  // Single keyboard entry point: the Keyboard Shortcut Engine resolves chords.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.repeat) return;

      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      const bare = !event.ctrlKey && !event.metaKey && !event.altKey;
      if (typing && bare) return;

      const keystroke = {
        key: event.key,
        ctrl: event.ctrlKey,
        alt: event.altKey,
        shift: event.shiftKey,
        meta: event.metaKey,
      };
      if (!shell.shortcuts.resolve(keystroke)) return;
      event.preventDefault();
      void shell.shortcuts.handle(keystroke);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [shell]);

  const value = useMemo<StudioContextValue>(
    () => ({
      session,
      overlay,
      activeWorkspaceId,
      themeId,
      dock,
      viewportWidth,
      reducedMotion,
      revision,
      liveMessage,
      openOverlay,
      closeOverlay,
      toggleOverlay,
      runCommand,
      announce,
      actions,
    }),
    [
      actions,
      activeWorkspaceId,
      announce,
      closeOverlay,
      dock,
      liveMessage,
      openOverlay,
      overlay,
      reducedMotion,
      revision,
      runCommand,
      session,
      themeId,
      toggleOverlay,
      viewportWidth,
    ],
  );

  return (
    <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
  );
}

export function useStudio(): StudioContextValue {
  const value = useContext(StudioContext);
  if (!value) {
    throw new Error("useStudio must be used inside <StudioProvider>");
  }
  return value;
}
