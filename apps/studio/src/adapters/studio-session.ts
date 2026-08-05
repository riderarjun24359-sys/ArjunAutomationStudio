/**
 * Thin domain adapter — boots headless facade without reimplementing logic.
 * Vite resolves @domain → ../../src (TypeScript sources).
 */

import {
  createStudioFacade,
  createV1ProductionGate,
  createVisionFlow,
  type StudioFacade,
  type StudioSurface,
  type VisionFlow,
  type V1GateReport,
} from "@domain/v1-production/index.js";

import {
  createColorWorkflow,
  createKeyframeEditor,
  createScopeEngine,
  createBatchRenderingService,
} from "@domain/video-editing/pro/index.js";

import {
  createAdvancedMixer,
  createProfessionalMastering,
} from "@domain/audio-editing/pro/index.js";

import {
  createDesignTokenService,
  createResponsiveLayouts,
} from "@domain/design-editing/pro/index.js";

import {
  createOrganizationManagement,
  createAdvancedPermissions,
} from "@domain/collaboration/enterprise/index.js";

export interface StudioSession {
  readonly facade: StudioFacade;
  readonly vision: VisionFlow;
  readonly gateReport: V1GateReport;
  readonly video: {
    color: ReturnType<typeof createColorWorkflow>;
    keys: ReturnType<typeof createKeyframeEditor>;
    scopes: ReturnType<typeof createScopeEngine>;
    render: ReturnType<typeof createBatchRenderingService>;
  };
  readonly audio: {
    mixer: ReturnType<typeof createAdvancedMixer>;
    mastering: ReturnType<typeof createProfessionalMastering>;
  };
  readonly design: {
    tokens: ReturnType<typeof createDesignTokenService>;
    responsive: ReturnType<typeof createResponsiveLayouts>;
  };
  readonly enterprise: {
    orgs: ReturnType<typeof createOrganizationManagement>;
    permissions: ReturnType<typeof createAdvancedPermissions>;
  };
}

let session: StudioSession | null = null;

export function bootStudioSession(): StudioSession {
  if (session) return session;

  const vision = createVisionFlow();
  const facade = createStudioFacade({ visionFlow: vision });
  facade.boot();

  const gate = createV1ProductionGate({
    facade,
    visionFlow: vision,
    phoenixPreserved: true,
    paymentsAbsent: true,
  });

  const color = createColorWorkflow();
  color.addNode({ name: "Primary grade" });
  color.registerLut({
    id: "lut-forge-warm",
    name: "Forge Warm",
    inputSpace: "rec709",
    outputSpace: "rec709",
  });

  const keys = createKeyframeEditor();
  const track = keys.ensureTrack("clip-demo", "opacity");
  keys.addKey(track.id, { frame: 0, value: 0, easing: "ease-out" });
  keys.addKey(track.id, { frame: 24, value: 1 });

  const scopes = createScopeEngine();
  scopes.capture(
    "waveform",
    0,
    Array.from({ length: 32 }, (_, i) => (Math.sin(i / 4) + 1) / 2),
  );

  const render = createBatchRenderingService();
  render.enqueue({ sequenceId: "seq-main", presetId: "h264-1080p" });

  const mixer = createAdvancedMixer();
  const bus = mixer.ensureBus({ name: "Reverb" });
  const ch = mixer.addChannel({ name: "VO" });
  mixer.addInsert(ch.id, "eq-parametric");
  mixer.addSend(ch.id, bus.id, -9);

  const mastering = createProfessionalMastering();
  mastering.createChain({ name: "Streaming -14 LUFS" });

  const tokens = createDesignTokenService();
  const set = tokens.createSet({ name: "Brand" });
  tokens.addToken(set.id, {
    name: "ember",
    type: "color",
    value: "#E86A2B",
  });

  const responsive = createResponsiveLayouts();
  responsive.addBreakpoint({ name: "Mobile", minWidth: 0 });
  responsive.addBreakpoint({ name: "Desktop", minWidth: 1024 });

  const orgs = createOrganizationManagement();
  const org = orgs.createOrg({ name: "Forge Studio", slug: "forge" });
  orgs.addDepartment(org.id, "Editorial");

  const permissions = createAdvancedPermissions();
  permissions.grant({
    principalId: "user-editor",
    resource: "project:*",
    action: "edit",
    effect: "allow",
  });

  session = {
    facade,
    vision,
    gateReport: gate.evaluate(),
    video: { color, keys, scopes, render },
    audio: { mixer, mastering },
    design: { tokens, responsive },
    enterprise: { orgs, permissions },
  };
  return session;
}

export function listSurfaces(): readonly StudioSurface[] {
  return bootStudioSession().facade.surfaces();
}
