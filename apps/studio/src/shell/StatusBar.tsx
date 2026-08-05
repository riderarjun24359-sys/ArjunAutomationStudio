import { useEffect, useMemo } from "react";
import type { StatusBarItem } from "@domain/workspace/index.js";
import { useStudio } from "../studio/StudioProvider";
import { STUDIO_WORKSPACES } from "../adapters/studio-session";

/**
 * Status Bar — presentation for the headless Status Bar registry. Feature
 * modules contribute items; this component binds shell-owned items (workspace,
 * readiness, assistance, notifications, viewport) and renders whatever the
 * registry holds, so a plugin item needs no change here.
 */
export function StatusBar() {
  const { session, dock, activeWorkspaceId, revision, runCommand } = useStudio();
  const { shell, sil, gateReport } = session;

  // Derived as primitives, not as an object: the effect below republishes
  // `status-bar.changed`, so an identity-unstable dependency would loop.
  void revision;
  const workspaceName =
    STUDIO_WORKSPACES.find((w) => w.id === activeWorkspaceId)?.name ?? "Studio";
  const themeName = shell.theme.getActive()?.name ?? "Forge Night";
  const unread = shell.notifications.unreadCount();
  const suggestions = sil.listSuggestions({ status: "active" }).length;
  const readiness = `${gateReport.score.score}/100`;
  const readinessOk = gateReport.ok;
  const breakpoint = dock.breakpoint;

  useEffect(() => {
    const facts = {
      workspaceName,
      themeName,
      unread,
      suggestions,
      readiness,
      readinessOk,
      breakpoint,
    };
    const { statusBar } = shell;
    statusBar.upsert({
      id: "shell.status.workspace",
      label: "Workspace",
      value: facts.workspaceName,
      align: "left",
      priority: 100,
      level: "neutral",
      commandId: "shell.openWorkspaceSwitcher",
      tooltip: "Switch workspace",
    });
    statusBar.upsert({
      id: "shell.status.readiness",
      label: "Readiness",
      value: facts.readiness,
      align: "left",
      priority: 90,
      level: facts.readinessOk ? "success" : "warning",
      tooltip: "V1 production gate score",
    });
    statusBar.upsert({
      id: "shell.status.assistance",
      label: "Assistance",
      value: `${facts.suggestions}`,
      align: "center",
      priority: 80,
      level: facts.suggestions > 0 ? "info" : "neutral",
      ariaLabel: `${facts.suggestions} active suggestions`,
      commandId: "shell.goto.creator-hub",
    });
    statusBar.upsert({
      id: "shell.status.notifications",
      label: "Unread",
      value: `${facts.unread}`,
      align: "right",
      priority: 70,
      level: facts.unread > 0 ? "warning" : "neutral",
      ariaLabel: `${facts.unread} unread notifications`,
      commandId: "shell.openNotifications",
    });
    statusBar.upsert({
      id: "shell.status.layout",
      label: "Layout",
      value: facts.breakpoint,
      align: "right",
      priority: 60,
      level: "neutral",
      ariaLabel: `Layout breakpoint ${facts.breakpoint}`,
      commandId: "shell.resetLayout",
      tooltip: "Reset dock layout",
    });
    statusBar.upsert({
      id: "shell.status.theme",
      label: "Theme",
      value: facts.themeName,
      align: "right",
      priority: 50,
      level: "neutral",
      commandId: "shell.cycleTheme",
    });
  }, [
    breakpoint,
    readiness,
    readinessOk,
    shell,
    suggestions,
    themeName,
    unread,
    workspaceName,
  ]);

  const snapshot = useMemo(() => {
    void revision;
    return shell.statusBar.snapshot();
  }, [revision, shell]);

  return (
    <footer
      className="status-bar"
      data-level={snapshot.highestLevel}
      aria-label="Studio status"
    >
      <div className="status-group status-left">
        {snapshot.left.map((item) => (
          <StatusEntry key={item.id} item={item} onRun={runCommand} />
        ))}
      </div>
      <div className="status-group status-center">
        {snapshot.center.map((item) => (
          <StatusEntry key={item.id} item={item} onRun={runCommand} />
        ))}
      </div>
      <div className="status-group status-right">
        {snapshot.right.map((item) => (
          <StatusEntry key={item.id} item={item} onRun={runCommand} />
        ))}
      </div>
    </footer>
  );
}

function StatusEntry({
  item,
  onRun,
}: {
  readonly item: StatusBarItem;
  readonly onRun: (commandId: string) => void;
}) {
  const content = (
    <>
      <span className="status-label" aria-hidden="true">
        {item.label}
      </span>
      {item.value === undefined ? null : (
        <span className="status-value" aria-hidden="true">
          {item.value}
        </span>
      )}
      {item.busy ? <span className="status-spinner" aria-hidden="true" /> : null}
    </>
  );

  if (item.commandId === undefined) {
    return (
      <span
        className="status-item"
        data-level={item.level}
        aria-label={item.ariaLabel}
        {...(item.tooltip ? { title: item.tooltip } : {})}
      >
        {content}
      </span>
    );
  }

  const commandId = item.commandId;
  return (
    <button
      type="button"
      className="status-item status-action"
      data-level={item.level}
      aria-label={item.ariaLabel}
      {...(item.tooltip ? { title: item.tooltip } : {})}
      onClick={() => {
        onRun(commandId);
      }}
    >
      {content}
    </button>
  );
}
