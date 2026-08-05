/**
 * Shared Workspace Framework types (Sprint 12).
 * Headless models only — no UI widgets or CSS.
 */

export type WorkspaceFrameworkLifecycle = "created" | "booted" | "shutdown";

export type DockSide = "left" | "right" | "top" | "bottom" | "center";

export type SplitOrientation = "horizontal" | "vertical";

export type PanelState = "open" | "closed" | "hidden";

export type WindowKind = "main" | "floating" | "utility";

export type NotificationLevel = "info" | "success" | "warning" | "error";

export type ActivityKind =
  | "navigation"
  | "workspace"
  | "command"
  | "layout"
  | "system";

export type AnnouncementPoliteness = "polite" | "assertive";

export const WORKSPACE_FRAMEWORK_VERSION = "0.1.0";

export const WORKSPACE_SERVICE_IDS = {
  framework: "workspace.framework",
  navigation: "workspace.global-navigation",
  workspaceManager: "workspace.manager",
  multiWorkspace: "workspace.multi",
  layout: "workspace.layout",
  docking: "workspace.docking",
  panels: "workspace.panels",
  windows: "workspace.windows",
  commands: "workspace.commands",
  notifications: "workspace.notifications",
  activity: "workspace.activity",
  shortcuts: "workspace.shortcuts",
  preferences: "workspace.preferences",
  theme: "workspace.theme",
  accessibility: "workspace.accessibility",
  dockLayout: "workspace.dock-layout",
  statusBar: "workspace.status-bar",
} as const;
