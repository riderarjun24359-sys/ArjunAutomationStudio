import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogEntry {
  readonly id: string;
  readonly level: LogLevel;
  readonly message: string;
  readonly category: string;
  readonly at: Date;
  readonly sessionId?: string;
  readonly context?: Readonly<Record<string, string | number | boolean>>;
}

/**
 * Structured logger for video workspace — integrates Media Diagnostics style reports.
 */
export interface VideoWorkspaceLogger {
  debug(message: string, context?: Record<string, string | number | boolean>): void;
  info(message: string, context?: Record<string, string | number | boolean>): void;
  warn(message: string, context?: Record<string, string | number | boolean>): void;
  error(message: string, context?: Record<string, string | number | boolean>): void;
  child(category: string): VideoWorkspaceLogger;
  list(filter?: { level?: LogLevel; category?: string }): readonly LogEntry[];
  clear(): void;
  setMaxEntries(n: number): void;
  exportReport(): Readonly<{
    generatedAt: Date;
    counts: Readonly<Record<LogLevel, number>>;
    entries: readonly LogEntry[];
  }>;
}

export function createVideoWorkspaceLogger(deps: {
  events: EventBus;
  sessionId?: () => string;
  category?: string;
  maxEntries?: number;
  /** Shared ring buffer when creating child loggers */
  sharedEntries?: LogEntry[];
  sharedSeq?: { n: number };
}): VideoWorkspaceLogger {
  const events = deps.events;
  const category = deps.category ?? "video-editing";
  const entries = deps.sharedEntries ?? [];
  const seq = deps.sharedSeq ?? { n: 0 };
  let maxEntries = deps.maxEntries ?? 500;

  function write(
    level: LogLevel,
    message: string,
    context?: Record<string, string | number | boolean>,
  ): void {
    const entry: LogEntry = Object.freeze({
      id: `log-${++seq.n}`,
      level,
      message,
      category,
      at: new Date(),
      ...(deps.sessionId && deps.sessionId()
        ? { sessionId: deps.sessionId() }
        : {}),
      ...(context !== undefined ? { context: Object.freeze({ ...context }) } : {}),
    });
    entries.push(entry);
    while (entries.length > maxEntries) {
      entries.shift();
    }
    events.publish("video-editing.log", {
      level,
      category,
      message,
      ...(entry.sessionId !== undefined ? { sessionId: entry.sessionId } : {}),
    });
  }

  const api: VideoWorkspaceLogger = {
    debug(message, context) {
      write("debug", message, context);
    },
    info(message, context) {
      write("info", message, context);
    },
    warn(message, context) {
      write("warn", message, context);
    },
    error(message, context) {
      write("error", message, context);
    },
    child(childCategory) {
      return createVideoWorkspaceLogger({
        events,
        category: `${category}.${childCategory}`,
        maxEntries,
        sharedEntries: entries,
        sharedSeq: seq,
        ...(deps.sessionId !== undefined ? { sessionId: deps.sessionId } : {}),
      });
    },
    list(filter) {
      let out = [...entries];
      if (filter?.level) {
        out = out.filter((e) => e.level === filter.level);
      }
      if (filter?.category) {
        out = out.filter((e) => e.category === filter.category);
      }
      return Object.freeze(out);
    },
    clear() {
      entries.length = 0;
    },
    setMaxEntries(n) {
      if (n < 1) {
        throw new Error("maxEntries must be >= 1");
      }
      maxEntries = n;
      while (entries.length > maxEntries) {
        entries.shift();
      }
    },
    exportReport() {
      const counts: Record<LogLevel, number> = {
        debug: 0,
        info: 0,
        warn: 0,
        error: 0,
      };
      for (const e of entries) {
        counts[e.level] += 1;
      }
      return Object.freeze({
        generatedAt: new Date(),
        counts: Object.freeze(counts),
        entries: Object.freeze([...entries]),
      });
    },
  };
  return api;
}
