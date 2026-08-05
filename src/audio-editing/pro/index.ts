/**
 * Program B audio professional modules barrel.
 */

export {
  createAdvancedMixer,
  type AdvancedMixer,
  type AdvancedMixerChannel,
  type MixerBus,
  type MixerInsert,
  type MixerSend,
} from "./advanced-mixer.js";

export {
  createAutomationCurvesService,
  type AutomationCurvesService,
  type AutomationCurve,
  type AutomationPoint,
  type AutomationParam,
} from "./automation-curves.js";

export {
  createAudioRestorationService,
  type AudioRestorationService,
  type RestorationJob,
  type RestorationKind,
} from "./audio-restoration.js";

export {
  createProfessionalMastering,
  type ProfessionalMastering,
  type MasteringChain,
  type MasteringPass,
} from "./professional-mastering.js";
