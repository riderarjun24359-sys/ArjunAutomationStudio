import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import {
  CEX_MODULE_IDS,
  type Checklist,
  type ChecklistItem,
  type ExperienceAction,
} from "../types.js";

export interface ProjectChecklists {
  readonly moduleId: typeof CEX_MODULE_IDS.projectChecklists;
  create(projectId: string, title?: string): Checklist;
  get(checklistId: string): Checklist | undefined;
  toggleItem(checklistId: string, itemId: string): ExperienceAction | undefined;
  progress(checklistId: string): { completed: number; total: number; percent: number };
  listForProject(projectId: string): readonly Checklist[];
}

const DEFAULT_ITEMS = Object.freeze([
  "Import source media",
  "Organize folders",
  "Complete primary edit",
  "Internal review",
  "Export deliverable",
]);

export function createProjectChecklists(deps: {
  events: EventBus;
}): ProjectChecklists {
  const byId = new Map<string, Checklist>();
  let seq = 0;

  return {
    moduleId: CEX_MODULE_IDS.projectChecklists,
    create(projectId, title = "Project delivery checklist") {
      seq += 1;
      const id = `chk-${seq}-${projectId}`;
      const items: ChecklistItem[] = DEFAULT_ITEMS.map((label, order) => ({
        id: `${id}-i${order}`,
        label,
        completed: false,
        optional: order === 3,
        order,
      }));
      const checklist: Checklist = {
        id,
        projectId,
        title,
        items: Object.freeze(items),
      };
      byId.set(id, checklist);
      deps.events.publish("creator-experience.checklist.created", {
        checklistId: id,
        projectId,
      });
      return checklist;
    },
    get(checklistId) {
      return byId.get(checklistId);
    },
    toggleItem(checklistId, itemId) {
      const chk = byId.get(checklistId);
      if (!chk) return undefined;
      const items = chk.items.map((it) =>
        it.id === itemId ? { ...it, completed: !it.completed } : it,
      );
      const next: Checklist = { ...chk, items: Object.freeze(items) };
      byId.set(checklistId, next);
      deps.events.publish("creator-experience.checklist.toggled", {
        checklistId,
        itemId,
      });
      return {
        id: `chk-tog-${itemId}`,
        kind: "advance_checklist",
        label: "Update checklist item",
        domain: "workflow",
        sourceModule: CEX_MODULE_IDS.projectChecklists,
        estimatedClicksSaved: 1,
        createdAt: new Date(),
        payload: { checklistId, itemId },
      };
    },
    progress(checklistId) {
      const chk = byId.get(checklistId);
      if (!chk) return { completed: 0, total: 0, percent: 0 };
      const total = chk.items.length;
      const completed = chk.items.filter((i) => i.completed).length;
      return {
        completed,
        total,
        percent: total === 0 ? 0 : Math.round((completed / total) * 100),
      };
    },
    listForProject(projectId) {
      return Object.freeze(
        [...byId.values()].filter((c) => c.projectId === projectId),
      );
    },
  };
}
