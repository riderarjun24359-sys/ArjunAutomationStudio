import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export interface FolderBlueprint {
  readonly id: string;
  readonly name: string;
  readonly paths: readonly string[];
  readonly forKinds: readonly ("video" | "audio" | "design" | "unified")[];
}

export interface SmartFolderStructure {
  readonly moduleId: typeof CEX_MODULE_IDS.smartFolderStructure;
  blueprints(): readonly FolderBlueprint[];
  apply(blueprintId: string, projectId: string): ExperienceAction | undefined;
  suggestFor(kinds: readonly ("video" | "audio" | "design")[]): FolderBlueprint;
}

const BLUEPRINTS: readonly FolderBlueprint[] = Object.freeze([
  {
    id: "fb-video",
    name: "Video production",
    paths: ["footage", "graphics", "audio", "exports", "archive"],
    forKinds: ["video"],
  },
  {
    id: "fb-audio",
    name: "Audio production",
    paths: ["recordings", "sfx", "music", "mixes", "exports"],
    forKinds: ["audio"],
  },
  {
    id: "fb-design",
    name: "Design production",
    paths: ["artboards", "assets", "brand", "exports"],
    forKinds: ["design"],
  },
  {
    id: "fb-unified",
    name: "Unified campaign",
    paths: ["01-raw", "02-working", "03-exports", "04-refs", "shared"],
    forKinds: ["unified"],
  },
]);

export function createSmartFolderStructure(deps: {
  events: EventBus;
}): SmartFolderStructure {
  return {
    moduleId: CEX_MODULE_IDS.smartFolderStructure,
    blueprints() {
      return BLUEPRINTS;
    },
    apply(blueprintId, projectId) {
      const bp = BLUEPRINTS.find((b) => b.id === blueprintId);
      if (!bp) return undefined;
      deps.events.publish("creator-experience.folders.applied", {
        blueprintId,
        projectId,
      });
      return {
        id: `folders-${blueprintId}`,
        kind: "setup_project",
        label: `Apply folders: ${bp.name}`,
        domain: "workflow",
        sourceModule: CEX_MODULE_IDS.smartFolderStructure,
        estimatedClicksSaved: bp.paths.length + 2,
        createdAt: new Date(),
        payload: { blueprintId, projectId, paths: bp.paths },
      };
    },
    suggestFor(kinds) {
      if (kinds.length > 1) {
        return BLUEPRINTS.find((b) => b.id === "fb-unified")!;
      }
      const kind = kinds[0] ?? "video";
      return (
        BLUEPRINTS.find((b) => b.forKinds.includes(kind)) ?? BLUEPRINTS[0]!
      );
    },
  };
}
