/**
 * Thin domain adapter — boots the headless platform once and exposes the
 * canonical registries to React. No product logic lives here: navigation,
 * search, commands, notifications, theme, docking and status all resolve to
 * the single Olympus/Workspace instances created below.
 *
 * Vite resolves @domain → ../../src (TypeScript sources).
 */

import {
  createStudioFacade,
  createV1ProductionGate,
  createVisionFlow,
  type StudioFacade,
  type StudioSurface,
  type StudioSurfaceId,
  type VisionFlow,
  type V1GateReport,
} from "@domain/v1-production/index.js";

import {
  createProjectOlympus,
  type ProjectOlympus,
} from "@domain/olympus/index.js";

import {
  createStudioIntelligenceLayer,
  type SilAnalyzeContext,
  type StudioIntelligenceLayer,
} from "@domain/studio-intelligence/index.js";

import {
  createCreatorExperienceExcellence,
  type CreatorExperienceExcellence,
} from "@domain/creator-experience/index.js";

import {
  ADL_THEME_IDS,
  registerAdlThemes,
  type StudioShell,
} from "@domain/workspace/index.js";

import type { NavigationRegionId } from "@domain/kernel/index.js";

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

/** Workspaces the switcher offers; ids double as dock-layout scopes. */
export interface StudioWorkspaceRef {
  readonly id: string;
  readonly name: string;
  readonly hint: string;
  /** Route opened when the workspace becomes active. */
  readonly route: string;
}

export const STUDIO_WORKSPACES: readonly StudioWorkspaceRef[] = Object.freeze([
  {
    id: "ws-video",
    name: "Video",
    hint: "Timeline, colour, render queue",
    route: "/workspace/timeline",
  },
  {
    id: "ws-audio",
    name: "Audio",
    hint: "Mixer, mastering, loudness",
    route: "/workspace/mixer",
  },
  {
    id: "ws-design",
    name: "Design",
    hint: "Canvas, tokens, artboards",
    route: "/workspace/canvas",
  },
  {
    id: "ws-studio",
    name: "Studio",
    hint: "Cross-discipline overview",
    route: "/workspace",
  },
]);

export const DOCK_REGION_IDS = {
  navigator: "region-navigator",
  inspector: "region-inspector",
  utility: "region-utility",
} as const;

export interface StudioSession {
  readonly olympus: ProjectOlympus;
  readonly shell: StudioShell;
  readonly sil: StudioIntelligenceLayer;
  readonly creatorExperience: CreatorExperienceExcellence;
  readonly facade: StudioFacade;
  readonly vision: VisionFlow;
  readonly gateReport: V1GateReport;
  readonly workspaces: readonly StudioWorkspaceRef[];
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

/** Navigation region each studio surface belongs to (Sprint 5 IA). */
const SURFACE_REGIONS: Readonly<Record<StudioSurfaceId, NavigationRegionId>> = {
  home: "home-of-work",
  "creator-hub": "home-of-work",
  workspace: "truth",
  timeline: "truth",
  canvas: "truth",
  mixer: "truth",
  marketplace: "ship",
  portfolio: "ship",
  analytics: "control",
  settings: "control",
};

/** Order regions appear in the universal navigation rail. */
export const NAV_REGION_ORDER: readonly NavigationRegionId[] = Object.freeze([
  "home-of-work",
  "truth",
  "ship",
  "control",
]);

export function navNodeId(surfaceId: StudioSurfaceId): string {
  return `studio.surface.${surfaceId}`;
}

export function surfaceIdFromNavNode(nodeId: string): StudioSurfaceId | undefined {
  const raw = nodeId.startsWith("studio.surface.")
    ? nodeId.slice("studio.surface.".length)
    : undefined;
  return raw !== undefined && raw in SURFACE_REGIONS
    ? (raw as StudioSurfaceId)
    : undefined;
}

let session: StudioSession | null = null;

export function bootStudioSession(): StudioSession {
  if (session) return session;

  const sil = createStudioIntelligenceLayer();
  const creatorExperience = createCreatorExperienceExcellence({
    kernel: sil.kernel,
    studioIntelligence: sil,
  });
  const olympus = createProjectOlympus({
    sil,
    creatorExperience,
    // The Forge UI owns ADL activation via registerAdlThemes below.
    ensureAdlTheme: false,
  });
  olympus.boot();

  const shell = olympus.shell;
  registerAdlThemes(shell.theme);
  shell.theme.setActive(ADL_THEME_IDS.night);

  const vision = createVisionFlow();
  const facade = createStudioFacade({ visionFlow: vision });
  facade.boot();

  seedNavigation(shell, facade);
  seedWorkspaces(shell);
  seedDockLayout(shell);
  seedProjectsAndAssets(olympus);
  seedCreatorExperience(creatorExperience);
  runIntelligencePass(sil);
  seedNotifications(shell);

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
    olympus,
    shell,
    sil,
    creatorExperience,
    facade,
    vision,
    gateReport: gate.evaluate(),
    workspaces: STUDIO_WORKSPACES,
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

function seedNavigation(shell: StudioShell, facade: StudioFacade): void {
  for (const surface of facade.surfaces()) {
    const id = navNodeId(surface.id);
    if (shell.kernel.navigation.hasNode(id)) continue;
    shell.navigation.registerNode({
      id,
      regionId: SURFACE_REGIONS[surface.id],
      label: surface.title,
      description: surface.description,
      relatedModuleIds: [`v1-production.surface.${surface.id}`],
    });
  }
}

function seedWorkspaces(shell: StudioShell): void {
  const kinds = {
    "ws-video": "video-editing",
    "ws-audio": "audio-editing",
    "ws-design": "design-editing",
    "ws-studio": "project",
  } as const;

  for (const workspace of STUDIO_WORKSPACES) {
    if (!shell.workspaces.has(workspace.id)) {
      shell.workspaces.create({
        id: workspace.id,
        name: `${workspace.name} workspace`,
        kind: kinds[workspace.id as keyof typeof kinds] ?? "project",
      });
    }
    shell.multiWorkspace.open(workspace.id);
  }
  shell.multiWorkspace.switchTo("ws-studio");
}

function seedDockLayout(shell: StudioShell): void {
  const { dockLayout, panels } = shell;

  dockLayout.defineRegion({
    id: DOCK_REGION_IDS.navigator,
    side: "left",
    title: "Navigator",
    defaultSize: 264,
    minSize: 208,
    maxSize: 420,
    docksFrom: "standard",
    collapsedMode: "overlay",
    essential: true,
  });
  dockLayout.defineRegion({
    id: DOCK_REGION_IDS.inspector,
    side: "right",
    title: "Inspector",
    defaultSize: 320,
    minSize: 260,
    maxSize: 520,
    docksFrom: "wide",
    collapsedMode: "tabbed",
  });
  dockLayout.defineRegion({
    id: DOCK_REGION_IDS.utility,
    side: "bottom",
    title: "Utility",
    defaultSize: 200,
    minSize: 140,
    maxSize: 420,
    docksFrom: "standard",
    collapsedMode: "hidden",
  });

  const seeds: readonly [string, string, string][] = [
    [DOCK_REGION_IDS.navigator, "panel-project", "Project"],
    [DOCK_REGION_IDS.navigator, "panel-assets", "Assets"],
    [DOCK_REGION_IDS.inspector, "panel-properties", "Properties"],
    [DOCK_REGION_IDS.inspector, "panel-suggestions", "Assistance"],
    [DOCK_REGION_IDS.utility, "panel-activity", "Activity"],
  ];

  for (const workspace of STUDIO_WORKSPACES) {
    seeds.forEach(([regionId, panelId, title], index) => {
      if (!panels.get(workspace.id, panelId)) {
        panels.register({ id: panelId, title, workspaceId: workspace.id });
      }
      dockLayout.assign(workspace.id, regionId, panelId, index);
      panels.open(workspace.id, panelId);
    });
  }
}

function seedProjectsAndAssets(olympus: ProjectOlympus): void {
  const { projects, assets } = olympus.foundation;
  if (projects.size() > 0) return;

  const project = projects.create({
    id: "proj-forge-reel",
    name: "Forge Reel 01",
    description: "Flagship brand reel — video, audio and design deliverables",
    ownerId: "user-creator",
  });
  projects.create({
    id: "proj-launch-kit",
    name: "Launch Kit",
    description: "Channel variants for the Q3 launch campaign",
    ownerId: "user-creator",
  });

  const seedAssets: readonly [string, string, "video" | "audio" | "image" | "document"][] =
    [
      ["asset-hero-cut", "Hero cut v4", "video"],
      ["asset-vo-master", "Voiceover master", "audio"],
      ["asset-key-art", "Key art 16x9", "image"],
      ["asset-brand-guide", "Brand guide", "document"],
      ["asset-title-card", "Title card", "image"],
      ["asset-score-bed", "Score bed", "audio"],
    ];

  for (const [id, name, kind] of seedAssets) {
    assets.register({ id, projectId: project.id, name, kind });
  }
}

function seedCreatorExperience(cex: CreatorExperienceExcellence): void {
  const { recentWorkHub, favorites } = cex;
  if (recentWorkHub.list().length > 0) return;

  recentWorkHub.record({
    id: "proj-forge-reel",
    title: "Forge Reel 01",
    kind: "project",
  });
  recentWorkHub.record({
    id: "asset-hero-cut",
    title: "Hero cut v4",
    kind: "asset",
  });
  recentWorkHub.record({
    id: "ws-video",
    title: "Video workspace",
    kind: "workspace",
  });
  recentWorkHub.record({
    id: "proj-launch-kit",
    title: "Launch Kit",
    kind: "project",
  });

  favorites.toggle({
    id: "proj-forge-reel",
    title: "Forge Reel 01",
    kind: "project",
  });
  favorites.toggle({
    id: "asset-key-art",
    title: "Key art 16x9",
    kind: "asset",
  });
}

/** Deterministic, non-blocking SIL pass that powers the dashboard. */
export const DASHBOARD_ANALYZE_CONTEXT: SilAnalyzeContext = Object.freeze({
  project: Object.freeze({
    projectId: "proj-forge-reel",
    name: "Forge Reel 01",
    milestonesTotal: 6,
    milestonesCompleted: 3,
    deliverablesTotal: 5,
    deliverablesReady: 2,
    tasksOpen: 9,
    tasksCompleted: 14,
    pendingReviews: 2,
    completedReviews: 4,
    exportJobsQueued: 1,
    exportJobsCompleted: 3,
    workspacesActive: Object.freeze(["video", "audio", "design"] as const),
  }),
  activeWorkspace: "video",
});

function runIntelligencePass(sil: StudioIntelligenceLayer): void {
  if (sil.listSuggestions({ status: "active" }).length > 0) return;
  sil.analyze(DASHBOARD_ANALYZE_CONTEXT);
}

function seedNotifications(shell: StudioShell): void {
  if (shell.notifications.list().length > 0) return;

  shell.notifications.notify({
    id: "notif-render",
    title: "Render queued",
    body: "Hero cut v4 · H.264 1080p is waiting for a render slot.",
    level: "info",
    source: "render-queue",
  });
  shell.notifications.notify({
    id: "notif-review",
    title: "Review requested",
    body: "Two reviewers are waiting on Forge Reel 01.",
    level: "warning",
    source: "review",
  });
  shell.notifications.notify({
    id: "notif-loudness",
    title: "Loudness target met",
    body: "Voiceover master conforms to −14 LUFS.",
    level: "success",
    source: "audio",
  });
}
