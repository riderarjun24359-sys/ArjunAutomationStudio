import type { CreatorLevel } from "../types.js";
import type { ReputationEngine } from "./reputation-engine.js";

export interface CreatorLevelsService {
  current(creatorId: string): CreatorLevel;
  refresh(creatorId: string): CreatorLevel;
  thresholds(): Readonly<Record<CreatorLevel, number>>;
}

const THRESHOLDS: Record<CreatorLevel, number> = {
  newcomer: 0,
  rising: 30,
  established: 55,
  pro: 75,
  elite: 90,
};

export function createCreatorLevelsService(deps: {
  reputation: ReputationEngine;
}): CreatorLevelsService {
  return {
    current(creatorId) {
      return deps.reputation.evaluate(creatorId).level;
    },
    refresh(creatorId) {
      return deps.reputation.refreshLevel(creatorId).level;
    },
    thresholds() {
      return Object.freeze({ ...THRESHOLDS });
    },
  };
}
