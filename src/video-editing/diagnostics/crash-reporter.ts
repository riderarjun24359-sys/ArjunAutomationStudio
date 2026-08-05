import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { VideoWorkspaceLogger } from "./logger.js";

export interface CrashReport {
  readonly id: string;
  readonly message: string;
  readonly at: Date;
  readonly sessionId?: string;
  readonly stack?: string;
  readonly context?: Readonly<Record<string, string | number | boolean>>;
  readonly handled: boolean;
}

/**
 * Pluggable crash reporter — in-process hook + capture (no external SaaS).
 */
export interface CrashReporter {
  /** Capture an error / crash without rethrowing. */
  capture(
    error: unknown,
    context?: Record<string, string | number | boolean>,
  ): CrashReport;
  /** Install global-ish hook for uncaught logical failures. */
  installHook(handler?: (report: CrashReport) => void): () => void;
  list(): readonly CrashReport[];
  latest(): CrashReport | undefined;
  clear(): void;
}

export function createCrashReporter(deps: {
  events: EventBus;
  sessionId?: () => string;
  logger?: VideoWorkspaceLogger;
}): CrashReporter {
  const { events, logger } = deps;
  const reports: CrashReport[] = [];
  const hooks: Array<(report: CrashReport) => void> = [];
  let seq = 0;

  function toReport(
    error: unknown,
    context?: Record<string, string | number | boolean>,
  ): CrashReport {
    const message =
      error instanceof Error ? error.message : String(error ?? "unknown");
    const stack = error instanceof Error ? error.stack : undefined;
    return Object.freeze({
      id: `crash-${++seq}`,
      message,
      at: new Date(),
      handled: true,
      ...(deps.sessionId && deps.sessionId()
        ? { sessionId: deps.sessionId() }
        : {}),
      ...(stack !== undefined ? { stack } : {}),
      ...(context !== undefined
        ? { context: Object.freeze({ ...context }) }
        : {}),
    });
  }

  return {
    capture(error, context) {
      const report = toReport(error, context);
      reports.push(report);
      logger?.error(report.message, {
        crashId: report.id,
        ...(context ?? {}),
      });
      events.publish("video-editing.crash.captured", {
        crashId: report.id,
        message: report.message,
        ...(report.sessionId !== undefined
          ? { sessionId: report.sessionId }
          : {}),
      });
      for (const h of hooks) {
        try {
          h(report);
        } catch {
          // hook failures must not cascade
        }
      }
      return report;
    },

    installHook(handler) {
      if (!handler) {
        return () => undefined;
      }
      hooks.push(handler);
      return () => {
        const idx = hooks.indexOf(handler);
        if (idx >= 0) {
          hooks.splice(idx, 1);
        }
      };
    },

    list() {
      return Object.freeze([...reports]);
    },

    latest() {
      return reports[reports.length - 1];
    },

    clear() {
      reports.length = 0;
    },
  };
}
