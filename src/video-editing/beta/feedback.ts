import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export type FeedbackCategory =
  | "bug"
  | "performance"
  | "ux"
  | "accessibility"
  | "crash"
  | "other";

export type FeedbackSeverity = "low" | "medium" | "high" | "critical";

export interface FeedbackContextSnapshot {
  readonly sessionId?: string;
  readonly projectId?: string;
  readonly timelineId?: string;
  readonly editorVersion: string;
  readonly platform: string;
  readonly clipCount?: number;
  readonly dirty?: boolean;
  readonly extra?: Readonly<Record<string, string | number | boolean>>;
}

export interface BetaFeedbackItem {
  readonly id: string;
  readonly category: FeedbackCategory;
  readonly severity: FeedbackSeverity;
  readonly message: string;
  readonly createdAt: Date;
  readonly context: FeedbackContextSnapshot;
  readonly tags?: readonly string[];
}

/**
 * In-app beta feedback collection — event/store API (no external service).
 */
export interface BetaFeedbackStore {
  submit(input: {
    category: FeedbackCategory;
    severity: FeedbackSeverity;
    message: string;
    tags?: readonly string[];
    context?: Partial<FeedbackContextSnapshot>;
  }): BetaFeedbackItem;
  list(filter?: {
    category?: FeedbackCategory;
    severity?: FeedbackSeverity;
  }): readonly BetaFeedbackItem[];
  get(id: string): BetaFeedbackItem | undefined;
  clear(): void;
  summarize(): Readonly<{
    total: number;
    byCategory: Readonly<Record<FeedbackCategory, number>>;
    bySeverity: Readonly<Record<FeedbackSeverity, number>>;
  }>;
}

export function createBetaFeedbackStore(deps: {
  events: EventBus;
  editorVersion: string;
  defaultContext?: () => Partial<FeedbackContextSnapshot>;
}): BetaFeedbackStore {
  const { events, editorVersion } = deps;
  const items: BetaFeedbackItem[] = [];
  let seq = 0;

  return {
    submit(input) {
      const base = deps.defaultContext?.() ?? {};
      const context: FeedbackContextSnapshot = Object.freeze({
        platform: process.platform,
        ...base,
        ...input.context,
        editorVersion,
      });
      const item: BetaFeedbackItem = Object.freeze({
        id: `feedback-${++seq}`,
        category: input.category,
        severity: input.severity,
        message: input.message,
        createdAt: new Date(),
        context,
        ...(input.tags !== undefined
          ? { tags: Object.freeze([...input.tags]) }
          : {}),
      });
      items.push(item);
      events.publish("video-editing.feedback.submitted", {
        feedbackId: item.id,
        category: item.category,
        severity: item.severity,
        ...(context.sessionId !== undefined
          ? { sessionId: context.sessionId }
          : {}),
      });
      return item;
    },

    list(filter) {
      let out = [...items];
      if (filter?.category) {
        out = out.filter((i) => i.category === filter.category);
      }
      if (filter?.severity) {
        out = out.filter((i) => i.severity === filter.severity);
      }
      return Object.freeze(out);
    },

    get(id) {
      return items.find((i) => i.id === id);
    },

    clear() {
      items.length = 0;
    },

    summarize() {
      const byCategory: Record<FeedbackCategory, number> = {
        bug: 0,
        performance: 0,
        ux: 0,
        accessibility: 0,
        crash: 0,
        other: 0,
      };
      const bySeverity: Record<FeedbackSeverity, number> = {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0,
      };
      for (const i of items) {
        byCategory[i.category] += 1;
        bySeverity[i.severity] += 1;
      }
      return Object.freeze({
        total: items.length,
        byCategory: Object.freeze(byCategory),
        bySeverity: Object.freeze(bySeverity),
      });
    },
  };
}
