import {
  proposeUnique,
  type SilAnalyzer,
} from "../core/analyzer.js";
import { SIL_MODULE_IDS, type SilAnalyzeContext } from "../types.js";
import type { SuggestionStore } from "../core/suggestion-store.js";

const SUGGESTED_CERTS = [
  { code: "video-fundamentals", skill: "video" },
  { code: "audio-fundamentals", skill: "audio" },
  { code: "design-fundamentals", skill: "design" },
] as const;

/** 28. Certification Recommendations */
export function createCertificationRecommendations(): SilAnalyzer {
  const moduleId = SIL_MODULE_IDS.certificationRecommendations;
  return {
    moduleId,
    analyze(context: SilAnalyzeContext, store: SuggestionStore) {
      const c = context.creator;
      if (!c) return Object.freeze([]);
      const held = new Set(c.certifications);
      const skills = new Set(c.skills.map((s) => s.toLowerCase()));
      const missing = SUGGESTED_CERTS.filter(
        (cert) => skills.has(cert.skill) && !held.has(cert.code),
      );
      if (missing.length === 0) return Object.freeze([]);
      return Object.freeze([
        proposeUnique(store, {
          category: "creator",
          sourceModule: moduleId,
          priority: "low",
          title: "Certification opportunities",
          message: `Optional certs matching your skills: ${missing.map((m) => m.code).join(", ")}.`,
          relatedEntityIds: [c.creatorId],
          tags: ["certification", "optional"],
        }),
      ]);
    },
  };
}
