/**
 * 14. Improve onboarding — compose with Creator Experience (X.3) when present.
 * Headless checklist + step catalog; does not invent a parallel onboarding UI.
 */

export interface OnboardingStep {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly optional: boolean;
}

export interface OnboardingProgress {
  readonly completedStepIds: readonly string[];
  readonly remainingStepIds: readonly string[];
  readonly percentComplete: number;
}

export interface UnifiedOnboarding {
  readonly steps: readonly OnboardingStep[];
  /** Optional X.3 creator-experience surface id when wired */
  readonly creatorExperienceModule?: string;
  complete(stepId: string): void;
  reset(): void;
  progress(): OnboardingProgress;
  isComplete(): boolean;
}

const DEFAULT_STEPS: readonly OnboardingStep[] = Object.freeze([
  {
    id: "boot-shell",
    title: "Enter the Studio",
    description: "Boot the studio shell and land in the home region",
    optional: false,
  },
  {
    id: "open-project",
    title: "Open or create a project",
    description: "Use unified project experience",
    optional: false,
  },
  {
    id: "try-search",
    title: "Try unified search",
    description: "Find a command, nav node, or asset from one surface",
    optional: false,
  },
  {
    id: "try-command",
    title: "Run a command",
    description: "Invoke via command palette or shortcut",
    optional: false,
  },
  {
    id: "export-once",
    title: "Enqueue an export",
    description: "Use unified export experience",
    optional: true,
  },
]);

export function createUnifiedOnboarding(options?: {
  creatorExperienceModule?: string;
  steps?: readonly OnboardingStep[];
}): UnifiedOnboarding {
  const steps = options?.steps ?? DEFAULT_STEPS;
  const completed = new Set<string>();

  return {
    steps,
    ...(options?.creatorExperienceModule !== undefined
      ? { creatorExperienceModule: options.creatorExperienceModule }
      : {}),
    complete(stepId) {
      if (!steps.some((s) => s.id === stepId)) {
        throw new Error(`Unknown onboarding step: ${stepId}`);
      }
      completed.add(stepId);
    },
    reset() {
      completed.clear();
    },
    progress() {
      const completedStepIds = steps
        .filter((s) => completed.has(s.id))
        .map((s) => s.id);
      const remainingStepIds = steps
        .filter((s) => !completed.has(s.id))
        .map((s) => s.id);
      const required = steps.filter((s) => !s.optional);
      const requiredDone = required.filter((s) => completed.has(s.id)).length;
      const percentComplete =
        required.length === 0
          ? 100
          : Math.round((requiredDone / required.length) * 100);
      return {
        completedStepIds: Object.freeze(completedStepIds),
        remainingStepIds: Object.freeze(remainingStepIds),
        percentComplete,
      };
    },
    isComplete() {
      return steps.filter((s) => !s.optional).every((s) => completed.has(s.id));
    },
  };
}
