import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export interface SearchableCommand {
  readonly id: string;
  readonly title: string;
  readonly keywords: readonly string[];
  readonly domain: string;
}

export interface CommandSearchEverywhere {
  readonly moduleId: typeof CEX_MODULE_IDS.commandSearchEverywhere;
  register(command: SearchableCommand): void;
  search(query: string, limit?: number): readonly SearchableCommand[];
  invoke(commandId: string): ExperienceAction | undefined;
  catalogSize(): number;
}

const DEFAULTS: readonly SearchableCommand[] = Object.freeze([
  {
    id: "cmd.new-project",
    title: "New project",
    keywords: ["create", "project", "new"],
    domain: "workflow",
  },
  {
    id: "cmd.open-recent",
    title: "Open recent work",
    keywords: ["recent", "open", "hub"],
    domain: "productivity",
  },
  {
    id: "cmd.help-search",
    title: "Search help",
    keywords: ["help", "docs", "guide"],
    domain: "help",
  },
  {
    id: "cmd.toggle-beginner",
    title: "Toggle beginner mode",
    keywords: ["beginner", "simplify", "mode"],
    domain: "onboarding",
  },
  {
    id: "cmd.export-deliverable",
    title: "Export deliverable",
    keywords: ["export", "deliver", "package"],
    domain: "workflow",
  },
]);

export function createCommandSearchEverywhere(deps: {
  events: EventBus;
}): CommandSearchEverywhere {
  const byId = new Map<string, SearchableCommand>(
    DEFAULTS.map((c) => [c.id, c]),
  );

  return {
    moduleId: CEX_MODULE_IDS.commandSearchEverywhere,
    register(command) {
      byId.set(command.id, command);
    },
    search(query, limit = 8) {
      const q = query.trim().toLowerCase();
      if (!q) return Object.freeze([...byId.values()].slice(0, limit));
      const scored = [...byId.values()]
        .map((c) => {
          const hay = `${c.title} ${c.keywords.join(" ")}`.toLowerCase();
          const score = hay.includes(q) ? (c.title.toLowerCase().startsWith(q) ? 2 : 1) : 0;
          return { c, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((x) => x.c);
      return Object.freeze(scored);
    },
    invoke(commandId) {
      const cmd = byId.get(commandId);
      if (!cmd) return undefined;
      deps.events.publish("creator-experience.command.invoked", { commandId });
      return {
        id: `cmd-inv-${commandId}`,
        kind: "run_command",
        label: cmd.title,
        domain: "productivity",
        sourceModule: CEX_MODULE_IDS.commandSearchEverywhere,
        estimatedClicksSaved: 4,
        createdAt: new Date(),
        payload: { commandId },
      };
    },
    catalogSize() {
      return byId.size;
    },
  };
}
