import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction, type TutorialLesson } from "../types.js";

export interface LearningPath {
  readonly id: string;
  readonly title: string;
  readonly lessonIds: readonly string[];
}

export interface InteractiveLearning {
  readonly moduleId: typeof CEX_MODULE_IDS.interactiveLearning;
  paths(): readonly LearningPath[];
  lessons(): readonly TutorialLesson[];
  enroll(pathId: string): ExperienceAction | undefined;
  markLessonDone(lessonId: string): void;
  pathProgress(pathId: string): number;
}

const LESSONS: readonly TutorialLesson[] = Object.freeze([
  {
    id: "learn-nav",
    title: "Navigate the studio",
    summary: "Shell, workspaces, commands.",
    estimatedMinutes: 5,
    steps: ["Open tour", "Try command search", "Switch workspace"],
    domain: "onboarding",
  },
  {
    id: "learn-deliver",
    title: "Deliver with confidence",
    summary: "Checklists and wizard.",
    estimatedMinutes: 8,
    steps: ["Create checklist", "Run wizard", "Export"],
    domain: "workflow",
  },
  {
    id: "learn-personalize",
    title: "Make it yours",
    summary: "Presets, keyboard, accessibility.",
    estimatedMinutes: 4,
    steps: ["Pick preset", "Apply keyboard profile", "Set a11y profile"],
    domain: "customization",
  },
]);

const PATHS: readonly LearningPath[] = Object.freeze([
  {
    id: "path-creator-basics",
    title: "Creator basics",
    lessonIds: ["learn-nav", "learn-deliver"],
  },
  {
    id: "path-pro-polish",
    title: "Professional polish",
    lessonIds: ["learn-deliver", "learn-personalize"],
  },
]);

export function createInteractiveLearning(deps: {
  events: EventBus;
}): InteractiveLearning {
  const done = new Set<string>();
  let enrolled: string | undefined;

  return {
    moduleId: CEX_MODULE_IDS.interactiveLearning,
    paths() {
      return PATHS;
    },
    lessons() {
      return LESSONS;
    },
    enroll(pathId) {
      const path = PATHS.find((p) => p.id === pathId);
      if (!path) return undefined;
      enrolled = pathId;
      deps.events.publish("creator-experience.learning.enrolled", { pathId });
      return {
        id: `learn-${pathId}`,
        kind: "start_tutorial",
        label: `Enroll: ${path.title}`,
        domain: "help",
        sourceModule: CEX_MODULE_IDS.interactiveLearning,
        estimatedClicksSaved: 3,
        createdAt: new Date(),
        payload: { pathId },
      };
    },
    markLessonDone(lessonId) {
      done.add(lessonId);
      deps.events.publish("creator-experience.learning.lesson-done", {
        lessonId,
        ...(enrolled !== undefined ? { enrolled } : {}),
      });
    },
    pathProgress(pathId) {
      const path = PATHS.find((p) => p.id === pathId);
      if (!path || path.lessonIds.length === 0) return 0;
      const completed = path.lessonIds.filter((id) => done.has(id)).length;
      return Math.round((completed / path.lessonIds.length) * 100);
    },
  };
}
