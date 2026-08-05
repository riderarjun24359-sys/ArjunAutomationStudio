import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { TimelineDataModel } from "../../media-engine/timeline-data-model/timeline-data-model.js";
import type { TimelineDocumentSnapshot } from "../../media-engine/timeline-data-model/timeline-data-model.js";

export type EditErrorSeverity = "recoverable" | "fatal";

export interface EditErrorRecord {
  readonly id: string;
  readonly op: string;
  readonly message: string;
  readonly severity: EditErrorSeverity;
  readonly at: Date;
  readonly recovered: boolean;
  readonly stack?: string;
}

/**
 * Structured error boundaries for editing ops — capture failures and restore dirty snapshot.
 */
export interface EditErrorBoundary {
  /** Run an edit op; on throw, restore last good snapshot if available. */
  run<T>(op: string, fn: () => T): T;
  /** Capture current timeline as recovery checkpoint for subsequent ops. */
  captureGoodState(): void;
  lastError(): EditErrorRecord | undefined;
  listErrors(): readonly EditErrorRecord[];
  clear(): void;
  /** Whether dirty recovery snapshot is held. */
  hasRecoveryState(): boolean;
}

export function createEditErrorBoundary(deps: {
  events: EventBus;
  sessionId: () => string;
  timeline: TimelineDataModel;
  timelineId: () => string;
}): EditErrorBoundary {
  const { events, sessionId, timeline, timelineId } = deps;
  const errors: EditErrorRecord[] = [];
  let good: TimelineDocumentSnapshot | undefined;
  let seq = 0;

  return {
    captureGoodState() {
      try {
        good = timeline.exportSnapshot(timelineId());
      } catch {
        good = undefined;
      }
    },

    hasRecoveryState() {
      return good !== undefined;
    },

    run(op, fn) {
      try {
        const result = fn();
        // Successful op updates good state
        try {
          good = timeline.exportSnapshot(timelineId());
        } catch {
          // keep previous good
        }
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const stack = err instanceof Error ? err.stack : undefined;
        let recovered = false;
        if (good) {
          try {
            timeline.importSnapshot(good);
            recovered = true;
          } catch {
            recovered = false;
          }
        }
        const record: EditErrorRecord = Object.freeze({
          id: `edit-err-${++seq}`,
          op,
          message,
          severity: recovered ? "recoverable" : "fatal",
          at: new Date(),
          recovered,
          ...(stack !== undefined ? { stack } : {}),
        });
        errors.push(record);
        events.publish("video-editing.edit.error", {
          sessionId: sessionId(),
          op,
          message,
          recovered,
          severity: record.severity,
        });
        if (!recovered) {
          throw err;
        }
        // Re-throw after recovery so callers can react, but state is clean
        const wrapped = new Error(
          `Edit op '${op}' failed and was recovered: ${message}`,
        );
        (wrapped as Error & { recovered: boolean; cause: unknown }).recovered =
          true;
        (wrapped as Error & { cause: unknown }).cause = err;
        throw wrapped;
      }
    },

    lastError() {
      return errors[errors.length - 1];
    },

    listErrors() {
      return Object.freeze([...errors]);
    },

    clear() {
      errors.length = 0;
    },
  };
}
