import {
  CREATOR_WORKFLOW_STEP_IDS,
  type CreatorWorkflowStepDefinition,
  type CreatorWorkflowStepId,
} from "../types.js";

const STEP_META: Record<
  CreatorWorkflowStepId,
  { name: string; description: string }
> = {
  "create-project": {
    name: "Create Project",
    description: "Register a project in Project & Asset Foundation",
  },
  "import-media": {
    name: "Import Media",
    description: "Enqueue import and register asset/media records",
  },
  "validate-media": {
    name: "Validate Media",
    description: "Run Media Engine validation against imported media",
  },
  "organize-assets": {
    name: "Organize Assets",
    description: "Folders, tags, versions for project assets",
  },
  "create-work-queue": {
    name: "Create Work Queue",
    description: "Lightweight work queue over collaboration tasks",
  },
  "assign-tasks": {
    name: "Assign Tasks",
    description: "Assign collaboration tasks to actors",
  },
  "review-readiness": {
    name: "Review Readiness",
    description: "Gate on approval state + media validation",
  },
  "generate-deliverable": {
    name: "Generate Deliverable Package",
    description: "Assemble logical package descriptor (no zip/render)",
  },
  "export-package": {
    name: "Export Package",
    description: "Enqueue package via Project & Asset Export Queue",
  },
  "archive-project": {
    name: "Archive Project",
    description: "Archive project via Archive System",
  },
};

export interface StepCatalog {
  list(): readonly CreatorWorkflowStepDefinition[];
  get(id: CreatorWorkflowStepId): CreatorWorkflowStepDefinition | undefined;
  orderedIds(): readonly CreatorWorkflowStepId[];
  indexOf(id: CreatorWorkflowStepId): number;
}

/**
 * Step Catalog — ordered creator workflow step definitions (Sprint 16 minimal).
 */
export function createStepCatalog(): StepCatalog {
  const steps: CreatorWorkflowStepDefinition[] = CREATOR_WORKFLOW_STEP_IDS.map(
    (id, index) =>
      Object.freeze({
        id,
        index,
        name: STEP_META[id].name,
        description: STEP_META[id].description,
      }),
  );

  const byId = new Map(steps.map((s) => [s.id, s]));

  return {
    list() {
      return Object.freeze([...steps]);
    },
    get(id) {
      return byId.get(id);
    },
    orderedIds() {
      return CREATOR_WORKFLOW_STEP_IDS;
    },
    indexOf(id) {
      return byId.get(id)?.index ?? -1;
    },
  };
}
