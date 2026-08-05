import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import {
  CEX_MODULE_IDS,
  type ExperienceAction,
  type SuccessMomentSpec,
} from "../types.js";

export interface SuccessExperience {
  readonly moduleId: typeof CEX_MODULE_IDS.successExperience;
  celebrate(input: {
    title: string;
    message: string;
    nextActions?: readonly string[];
  }): { moment: SuccessMomentSpec; action: ExperienceAction };
  last(): SuccessMomentSpec | undefined;
}

export function createSuccessExperience(deps: {
  events: EventBus;
}): SuccessExperience {
  let last: SuccessMomentSpec | undefined;
  let seq = 0;

  return {
    moduleId: CEX_MODULE_IDS.successExperience,
    celebrate(input) {
      seq += 1;
      const moment: SuccessMomentSpec = {
        id: `success-${seq}`,
        title: input.title,
        message: input.message,
        nextActions: Object.freeze([
          ...(input.nextActions ?? ["Continue", "Open recent"]),
        ]),
        celebrateLightly: true,
      };
      last = moment;
      deps.events.publish("creator-experience.success", {
        id: moment.id,
        title: moment.title,
      });
      const action: ExperienceAction = {
        id: `succ-act-${moment.id}`,
        kind: "acknowledge_success",
        label: moment.title,
        domain: "quality",
        sourceModule: CEX_MODULE_IDS.successExperience,
        estimatedClicksSaved: 1,
        createdAt: new Date(),
      };
      return { moment, action };
    },
    last() {
      return last;
    },
  };
}
