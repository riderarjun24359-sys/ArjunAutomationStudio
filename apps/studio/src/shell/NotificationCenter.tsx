import { useCallback, useMemo, useState } from "react";
import type { Notification, NotificationLevel } from "@domain/workspace/index.js";
import { useStudio } from "../studio/StudioProvider";
import { Modal } from "../components/Modal";
import { EmptyState } from "../components/Feedback";
import { VirtualList } from "../components/VirtualList";

const ROW_HEIGHT = 72;
const VIEWPORT_HEIGHT = 360;

const LEVEL_FILTERS: readonly {
  readonly id: "all" | NotificationLevel;
  readonly label: string;
}[] = [
  { id: "all", label: "All" },
  { id: "error", label: "Errors" },
  { id: "warning", label: "Warnings" },
  { id: "success", label: "Done" },
  { id: "info", label: "Info" },
];

function timeLabel(value: Date): string {
  return value.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Notification Center — a view of the Workspace notification registry. Read and
 * dismissal state live in the registry, so the status bar badge and this list
 * can never disagree.
 */
export function NotificationCenter() {
  const { session, closeOverlay, announce, revision } = useStudio();
  const { shell } = session;
  const [level, setLevel] = useState<"all" | NotificationLevel>("all");
  const [showDismissed, setShowDismissed] = useState(false);

  const items = useMemo(() => {
    void revision;
    return shell.notifications.list({
      includeDismissed: showDismissed,
      ...(level === "all" ? {} : { level }),
    });
  }, [level, revision, shell, showDismissed]);

  const unread = useMemo(() => {
    void revision;
    return shell.notifications.unreadCount();
  }, [revision, shell]);

  const dismiss = useCallback(
    (item: Notification) => {
      shell.notifications.dismiss(item.id);
      announce(`Dismissed ${item.title}`);
    },
    [announce, shell],
  );

  const markAllRead = useCallback(() => {
    for (const item of shell.notifications.list()) {
      if (!item.read) {
        shell.notifications.markRead(item.id);
      }
    }
    announce("All notifications marked read");
  }, [announce, shell]);

  return (
    <Modal
      title="Notifications"
      description={`${unread} unread of ${items.length} shown.`}
      onClose={closeOverlay}
      variant="panel"
      footer={
        <div className="button-row">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={markAllRead}
            disabled={unread === 0}
          >
            Mark all read
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            aria-pressed={showDismissed}
            onClick={() => {
              setShowDismissed((value) => !value);
            }}
          >
            {showDismissed ? "Hide dismissed" : "Show dismissed"}
          </button>
        </div>
      }
    >
      <div className="filter-row" role="group" aria-label="Severity">
        {LEVEL_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={`filter-chip${level === filter.id ? " selected" : ""}`}
            aria-pressed={level === filter.id}
            onClick={() => {
              setLevel(filter.id);
            }}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <VirtualList
        items={items}
        rowHeight={ROW_HEIGHT}
        height={VIEWPORT_HEIGHT}
        getKey={(item) => item.id}
        listProps={{
          role: "list",
          "aria-label": "Notifications",
          className: "virtual-list notification-list",
        }}
        rowProps={(item) => ({
          role: "listitem",
          className: "virtual-row notification-row",
          "data-level": item.level,
        })}
        emptyState={
          <EmptyState
            headline="Inbox clear"
            guidance="Renders, reviews and delivery checks report here as they happen."
          />
        }
        renderRow={(item) => (
          <>
            <span className="notification-body">
              <span className="notification-title">
                {item.read ? null : (
                  <span className="unread-dot" aria-label="Unread" />
                )}
                {item.title}
              </span>
              {item.body ? (
                <span className="notification-text">{item.body}</span>
              ) : null}
              <span className="notification-meta">
                {item.source ?? "studio"} · {timeLabel(item.createdAt)}
              </span>
            </span>
            {item.dismissed ? (
              <span className="tag">dismissed</span>
            ) : (
              <button
                type="button"
                className="btn btn-icon"
                aria-label={`Dismiss ${item.title}`}
                onClick={() => {
                  dismiss(item);
                }}
              >
                <span aria-hidden="true">✕</span>
              </button>
            )}
          </>
        )}
      />
    </Modal>
  );
}
