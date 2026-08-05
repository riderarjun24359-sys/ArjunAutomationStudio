import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  ExperiencePolicy,
  Tip,
  TipDraft,
  TipStatus,
} from "../types.js";

export interface TipStore {
  propose(draft: TipDraft): Tip;
  dismiss(tipId: string): Tip | undefined;
  get(tipId: string): Tip | undefined;
  list(filter?: {
    status?: TipStatus;
    domain?: Tip["domain"];
    sourceModule?: string;
  }): readonly Tip[];
  clear(): void;
  activeCount(): number;
}

let seq = 0;

function nextId(): string {
  seq += 1;
  return `cex-tip-${Date.now().toString(36)}-${seq}`;
}

export function createTipStore(deps: {
  events: EventBus;
  policy: ExperiencePolicy;
}): TipStore {
  const byId = new Map<string, Tip>();

  return {
    propose(draft) {
      const title = draft.title.trim();
      const body = draft.body.trim();
      const tip: Tip = {
        id: draft.id ?? nextId(),
        domain: draft.domain,
        sourceModule: draft.sourceModule,
        title,
        body,
        dismissible: true,
        blocking: false,
        status: "active",
        createdAt: new Date(),
        tags: Object.freeze([...(draft.tags ?? [])]),
        relatedActionIds: Object.freeze([...(draft.relatedActionIds ?? [])]),
        a11y: {
          ariaLabel: draft.a11y?.ariaLabel ?? `Tip: ${title}. ${body}`,
          polite: draft.a11y?.polite ?? true,
          role: draft.a11y?.role ?? "status",
          dismissLabel: draft.a11y?.dismissLabel ?? "Dismiss tip",
        },
      };
      deps.policy.assertTip(tip);
      byId.set(tip.id, tip);
      deps.events.publish("creator-experience.tip.proposed", {
        tipId: tip.id,
        domain: tip.domain,
        sourceModule: tip.sourceModule,
      });
      return tip;
    },

    dismiss(tipId) {
      const current = byId.get(tipId);
      if (!current || current.status === "dismissed") return current;
      const dismissed: Tip = {
        ...current,
        status: "dismissed",
        dismissedAt: new Date(),
      };
      byId.set(tipId, dismissed);
      deps.events.publish("creator-experience.tip.dismissed", {
        tipId,
        sourceModule: dismissed.sourceModule,
      });
      return dismissed;
    },

    get(tipId) {
      return byId.get(tipId);
    },

    list(filter) {
      let items = [...byId.values()];
      if (filter?.status) items = items.filter((t) => t.status === filter.status);
      if (filter?.domain) items = items.filter((t) => t.domain === filter.domain);
      if (filter?.sourceModule) {
        items = items.filter((t) => t.sourceModule === filter.sourceModule);
      }
      return Object.freeze(items);
    },

    clear() {
      byId.clear();
    },

    activeCount() {
      return [...byId.values()].filter((t) => t.status === "active").length;
    },
  };
}
