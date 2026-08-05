import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import {
  CEX_MODULE_IDS,
  type ExperienceAction,
  type TutorialLesson,
} from "../types.js";

export interface InteractiveTutorials {
  readonly moduleId: typeof CEX_MODULE_IDS.interactiveTutorials;
  catalog(): readonly TutorialLesson[];
  start(lessonId: string): ExperienceAction | undefined;
  progress(lessonId: string): number;
  complete(lessonId: string): ExperienceAction | undefined;
  activeLessonId(): string | undefined;
}

const LESSONS: readonly TutorialLesson[] = Object.freeze([
  {
    id: "tut-import-organize",
    title: "Import and organize",
    summary: "Bring assets in and let smart folders reduce clutter.",
    estimatedMinutes: 4,
    steps: ["Open import", "Select files", "Confirm auto-organize", "Review folders"],
    domain: "onboarding",
  },
  {
    id: "tut-first-deliverable",
    title: "Ship a deliverable",
    summary: "Use the deliverable wizard to finish in fewer clicks.",
    estimatedMinutes: 6,
    steps: ["Open wizard", "Pick format", "Review checklist", "Export package"],
    domain: "workflow",
  },
  {
    id: "tut-keyboard-power",
    title: "Keyboard power user",
    summary: "Learn the shortcuts that save the most time.",
    estimatedMinutes: 3,
    steps: ["Open shortcut guide", "Try command search", "Switch workspace"],
    domain: "productivity",
  },
]);

export function createInteractiveTutorials(deps: {
  events: EventBus;
}): InteractiveTutorials {
  const progressMap = new Map<string, number>();
  let active: string | undefined;

  return {
    moduleId: CEX_MODULE_IDS.interactiveTutorials,
    catalog() {
      return LESSONS;
    },
    start(lessonId) {
      const lesson = LESSONS.find((l) => l.id === lessonId);
      if (!lesson) return undefined;
      active = lessonId;
      progressMap.set(lessonId, 0);
      deps.events.publish("creator-experience.tutorial.started", { lessonId });
      return {
        id: `tut-start-${lessonId}`,
        kind: "start_tutorial",
        label: `Start: ${lesson.title}`,
        domain: "onboarding",
        sourceModule: CEX_MODULE_IDS.interactiveTutorials,
        estimatedClicksSaved: 3,
        createdAt: new Date(),
        payload: { lessonId },
      };
    },
    progress(lessonId) {
      return progressMap.get(lessonId) ?? 0;
    },
    complete(lessonId) {
      const lesson = LESSONS.find((l) => l.id === lessonId);
      if (!lesson) return undefined;
      progressMap.set(lessonId, 100);
      if (active === lessonId) active = undefined;
      deps.events.publish("creator-experience.tutorial.completed", { lessonId });
      return {
        id: `tut-done-${lessonId}`,
        kind: "acknowledge_success",
        label: `Completed: ${lesson.title}`,
        domain: "onboarding",
        sourceModule: CEX_MODULE_IDS.interactiveTutorials,
        estimatedClicksSaved: 2,
        createdAt: new Date(),
      };
    },
    activeLessonId() {
      return active;
    },
  };
}
