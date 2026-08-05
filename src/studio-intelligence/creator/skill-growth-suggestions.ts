import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

/** 29. Skill Growth Suggestions */
export function createSkillGrowthSuggestions(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.skillGrowth;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const c = context.creator;
      const p = context.project;
      if (!c) return Object.freeze([]);
      const skills = new Set(c.skills.map((s) => s.toLowerCase()));
      const out = [];
      for (const kind of p?.workspacesActive ?? []) {
        if (kind === "unknown") continue;
        if (!skills.has(kind)) {
          out.push(
            proposeUnique(store, {
              category: "creator",
              sourceModule: moduleId,
              priority: "low",
              title: `Grow ${kind} skills`,
              message: `You are active in ${kind} but have not marked ${kind} as a skill yet.`,
              relatedEntityIds: [c.creatorId],
              tags: ["skill", kind],
            }),
          );
        }
      }
      if (skills.size === 0) {
        out.push(
          proposeUnique(store, {
            category: "creator",
            sourceModule: moduleId,
            priority: "medium",
            title: "Define your creative skills",
            message: "Listing skills helps SIL tailor optional growth suggestions.",
            relatedEntityIds: [c.creatorId],
            tags: ["skill"],
          }),
        );
      }
      return Object.freeze(out);
    },
  };
}
