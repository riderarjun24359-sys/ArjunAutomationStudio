import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export type CommandHandler = () => void | Promise<void>;

export interface CommandDefinition {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly keywords?: readonly string[];
  readonly category?: string;
  readonly handler: CommandHandler;
}

export interface CommandMatch {
  readonly command: Omit<CommandDefinition, "handler">;
  readonly score: number;
}

export interface CommandPalette {
  register(command: CommandDefinition): void;
  unregister(commandId: string): boolean;
  get(commandId: string): CommandDefinition | undefined;
  list(): readonly Omit<CommandDefinition, "handler">[];
  filter(query: string, limit?: number): readonly CommandMatch[];
  execute(commandId: string): Promise<void>;
}

function fuzzyScore(query: string, text: string): number {
  const q = query.trim().toLowerCase();
  if (!q) {
    return 1;
  }
  const t = text.toLowerCase();
  if (t === q) {
    return 100;
  }
  if (t.startsWith(q)) {
    return 80;
  }
  if (t.includes(q)) {
    return 60;
  }
  let ti = 0;
  let matched = 0;
  for (let qi = 0; qi < q.length; qi += 1) {
    const ch = q[qi];
    let found = false;
    while (ti < t.length) {
      if (t[ti] === ch) {
        matched += 1;
        ti += 1;
        found = true;
        break;
      }
      ti += 1;
    }
    if (!found) {
      return 0;
    }
  }
  return matched > 0 ? 20 + matched : 0;
}

function toCommandMeta(
  command: CommandDefinition,
): Omit<CommandDefinition, "handler"> {
  return {
    id: command.id,
    title: command.title,
    ...(command.description !== undefined
      ? { description: command.description }
      : {}),
    ...(command.keywords !== undefined ? { keywords: command.keywords } : {}),
    ...(command.category !== undefined ? { category: command.category } : {}),
  };
}

function scoreCommand(query: string, command: CommandDefinition): number {
  const parts = [
    command.title,
    command.id,
    command.description ?? "",
    command.category ?? "",
    ...(command.keywords ?? []),
  ];
  let best = 0;
  for (const part of parts) {
    best = Math.max(best, fuzzyScore(query, part));
  }
  return best;
}

/**
 * Command Palette — headless command registry + fuzzy filter + invoke.
 */
export function createCommandPalette(deps: { events: EventBus }): CommandPalette {
  const { events } = deps;
  const commands = new Map<string, CommandDefinition>();

  return {
    register(command) {
      if (commands.has(command.id)) {
        throw new Error(`Command already registered: ${command.id}`);
      }
      commands.set(command.id, command);
    },

    unregister(commandId) {
      return commands.delete(commandId);
    },

    get(commandId) {
      return commands.get(commandId);
    },

    list() {
      return Object.freeze(
        [...commands.values()].map((command) =>
          Object.freeze(toCommandMeta(command)),
        ),
      );
    },

    filter(query, limit = 20) {
      const matches: CommandMatch[] = [];
      for (const command of commands.values()) {
        const score = scoreCommand(query, command);
        if (score > 0) {
          matches.push({ command: toCommandMeta(command), score });
        }
      }
      matches.sort((a, b) => b.score - a.score || a.command.title.localeCompare(b.command.title));
      return Object.freeze(matches.slice(0, Math.max(0, limit)));
    },

    async execute(commandId) {
      const command = commands.get(commandId);
      if (!command) {
        throw new Error(`Unknown command: ${commandId}`);
      }
      await command.handler();
      events.publish("command.executed", { commandId });
    },
  };
}
