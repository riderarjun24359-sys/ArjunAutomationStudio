/**
 * Workspace Framework public API (Sprint 12).
 */

export {
  createStudioShell,
  type StudioShell,
  type StudioShellOptions,
} from "./studio-shell.js";

export {
  WORKSPACE_FRAMEWORK_VERSION,
  WORKSPACE_SERVICE_IDS,
  type ActivityKind,
  type AnnouncementPoliteness,
  type DockSide,
  type NotificationLevel,
  type PanelState,
  type SplitOrientation,
  type WindowKind,
  type WorkspaceFrameworkLifecycle,
} from "./types.js";

export {
  createWorkspaceManager,
  type CreateWorkspaceInput,
  type WorkspaceManager,
} from "./workspace-manager/workspace-manager.js";

export {
  createMultiWorkspaceSupport,
  type MultiWorkspaceSupport,
  type OpenWorkspaceSession,
} from "./multi-workspace/multi-workspace.js";

export {
  createGlobalNavigation,
  type GlobalNavigation,
  type NavigationTrailEntry,
} from "./global-navigation/global-navigation.js";

export {
  createLayoutEngine,
  type LayoutEngine,
  type LayoutLeaf,
  type LayoutNode,
  type LayoutSplit,
  type WorkspaceLayout,
} from "./layout-engine/layout-engine.js";

export {
  createDockingSystem,
  type DockPlacement,
  type DockingSystem,
} from "./docking-system/docking-system.js";

export {
  createResponsiveDockLayout,
  DOCK_BREAKPOINTS,
  type DockBreakpoint,
  type DockBreakpointRange,
  type DockLayoutSnapshot,
  type DockRegionDefinition,
  type DockRegionMode,
  type DockRegionState,
  type ResponsiveDockLayout,
} from "./responsive-dock-layout/responsive-dock-layout.js";

export {
  createStatusBar,
  type StatusBar,
  type StatusBarAlign,
  type StatusBarItem,
  type StatusBarItemInput,
  type StatusBarLevel,
  type StatusBarSnapshot,
} from "./status-bar/status-bar.js";

export {
  createPanelManager,
  type PanelDefinition,
  type PanelInstance,
  type PanelManager,
} from "./panel-manager/panel-manager.js";

export {
  createWindowManager,
  type WindowDefinition,
  type WindowInstance,
  type WindowManager,
} from "./window-manager/window-manager.js";

export {
  createCommandPalette,
  type CommandDefinition,
  type CommandHandler,
  type CommandMatch,
  type CommandPalette,
} from "./command-palette/command-palette.js";

export {
  createNotificationCenter,
  type Notification,
  type NotificationCenter,
  type NotificationInput,
} from "./notification-center/notification-center.js";

export {
  createActivityCenter,
  type ActivityCenter,
  type ActivityEntry,
  type ActivityInput,
} from "./activity-center/activity-center.js";

export {
  createKeyboardShortcutEngine,
  normalizeChord,
  type KeyboardShortcutEngine,
  type KeyModifiers,
  type Keystroke,
  type ShortcutBinding,
} from "./keyboard-shortcut-engine/keyboard-shortcut-engine.js";

export {
  createPreferencesSystem,
  type PreferenceDefinition,
  type PreferenceState,
  type PreferencesSystem,
} from "./preferences-system/preferences-system.js";

export {
  createThemeManager,
  type ThemeDefinition,
  type ThemeManager,
  type ThemeTokenMap,
} from "./theme-manager/theme-manager.js";

export {
  ADL_BASELINE_TOKEN_KEYS,
  ADL_ROLE_TOKEN_KEYS,
  ADL_THEMES,
  ADL_THEME_IDS,
  isAdlThemeId,
  missingAdlRoleTokens,
  registerAdlThemes,
  resolveAdlTokens,
  tokenToCssVariable,
  type AdlRoleTokenKey,
  type AdlThemeDefinition,
  type AdlThemeId,
  type AdlTokenResolution,
} from "./theme-manager/adl-theme-tokens.js";

export {
  createAccessibilityLayer,
  type AccessibilityLayer,
  type AccessibilityPreferences,
  type Announcement,
} from "./accessibility-layer/accessibility-layer.js";
