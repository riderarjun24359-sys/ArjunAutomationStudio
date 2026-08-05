import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export interface HelpArticle {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly tags: readonly string[];
  readonly body: string;
}

export interface SearchableHelpCenter {
  readonly moduleId: typeof CEX_MODULE_IDS.searchableHelpCenter;
  search(query: string, limit?: number): readonly HelpArticle[];
  get(id: string): HelpArticle | undefined;
  open(id: string): ExperienceAction | undefined;
}

const ARTICLES: readonly HelpArticle[] = Object.freeze([
  {
    id: "help-first-run",
    title: "First-run experience",
    summary: "Optional walkthrough that never blocks work.",
    tags: ["onboarding", "tour"],
    body: "Start, skip, or complete the first-run guide. All tips are dismissible.",
  },
  {
    id: "help-one-click",
    title: "One-click project setup",
    summary: "Folders, checklist, and template in a single action.",
    tags: ["workflow", "setup"],
    body: "Creates a sensible folder tree and delivery checklist instantly.",
  },
  {
    id: "help-commands",
    title: "Command search everywhere",
    summary: "Find and run any studio action from one search box.",
    tags: ["productivity", "keyboard"],
    body: "Fuzzy search across onboarding, workflow, and help commands.",
  },
  {
    id: "help-a11y",
    title: "Accessibility profiles",
    summary: "Reduce motion, high contrast, larger targets, keyboard-only.",
    tags: ["accessibility", "customization"],
    body: "Apply a profile in one step; aligns with ADL accessibility standards.",
  },
  {
    id: "help-sil",
    title: "Workflow assistant and SIL",
    summary: "Optionally surface Studio Intelligence suggestions as tips.",
    tags: ["help", "intelligence"],
    body: "When SIL is present, suggestions can be mirrored as dismissible tips. Never mandatory.",
  },
]);

export function createSearchableHelpCenter(deps: {
  events: EventBus;
}): SearchableHelpCenter {
  return {
    moduleId: CEX_MODULE_IDS.searchableHelpCenter,
    search(query, limit = 10) {
      const q = query.trim().toLowerCase();
      if (!q) return Object.freeze(ARTICLES.slice(0, limit));
      return Object.freeze(
        ARTICLES.filter((a) => {
          const hay = `${a.title} ${a.summary} ${a.tags.join(" ")} ${a.body}`.toLowerCase();
          return hay.includes(q);
        }).slice(0, limit),
      );
    },
    get(id) {
      return ARTICLES.find((a) => a.id === id);
    },
    open(id) {
      const article = ARTICLES.find((a) => a.id === id);
      if (!article) return undefined;
      deps.events.publish("creator-experience.help.opened", { id });
      return {
        id: `help-open-${id}`,
        kind: "open_help",
        label: article.title,
        domain: "help",
        sourceModule: CEX_MODULE_IDS.searchableHelpCenter,
        estimatedClicksSaved: 3,
        createdAt: new Date(),
        payload: { id },
      };
    },
  };
}
