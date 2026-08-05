import {
  createCollaborationFoundation,
  type CollaborationFoundation,
} from "../collaboration/collaboration-foundation.js";
import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import {
  createMediaEngine,
  type MediaEngine,
} from "../media-engine/media-engine.js";
import {
  createProjectAssetFoundation,
  type ProjectAssetFoundation,
} from "../project-asset-foundation/foundation.js";
import {
  createAudioWorkspace,
  type AudioWorkspace,
} from "../audio-editing/audio-editing-workspace.js";
import {
  createDesignWorkspace,
  type DesignWorkspace,
} from "../design-editing/design-editing-workspace.js";
import {
  createVideoEditingWorkspace,
  type VideoEditingWorkspace,
} from "../video-editing/video-editing-workspace.js";
import {
  createStudioShell,
  type StudioShell,
} from "../workspace/studio-shell.js";
import {
  createUnifiedProjectA11y,
  type UnifiedProjectA11y,
} from "./accessibility/a11y.js";
import {
  createUnifiedExportCenter,
  type UnifiedExportCenter,
} from "./export/unified-export-center.js";
import {
  createDeliveryPackageService,
  type DeliveryPackageService,
} from "./export/delivery-packages.js";
import {
  createMultiFormatExportQueue,
  type MultiFormatExportQueue,
} from "./export/multi-format-export-queue.js";
import {
  createActivityDashboard,
  type ActivityDashboard,
} from "./insights/activity-dashboard.js";
import {
  createCompletionAnalytics,
  type CompletionAnalytics,
} from "./insights/completion-analytics.js";
import {
  createResourceUsageService,
  type ResourceUsageService,
} from "./insights/resource-usage.js";
import {
  createTimelineProgressService,
  type TimelineProgressService,
} from "./insights/timeline-progress.js";
import {
  createUnifiedProjectDashboard,
  type UnifiedProjectDashboard,
} from "./project-core/dashboard.js";
import {
  createDeliverableService,
  type DeliverableService,
} from "./project-core/deliverables.js";
import {
  createMilestoneService,
  type MilestoneService,
} from "./project-core/milestones.js";
import {
  createProjectOverviewService,
  type ProjectOverviewService,
} from "./project-core/overview.js";
import {
  createProjectHealthService,
  type ProjectHealthService,
} from "./project-core/project-health.js";
import {
  createSharedCalendarService,
  type SharedCalendarService,
} from "./project-core/shared-calendar.js";
import {
  createSharedTimelineService,
  type SharedTimelineService,
} from "./project-core/shared-timeline.js";
import {
  createAssetDependencyService,
  type AssetDependencyService,
} from "./shared-assets/asset-dependencies.js";
import {
  createCrossWorkspaceLinking,
  type CrossWorkspaceLinking,
} from "./shared-assets/cross-workspace-linking.js";
import {
  createGlobalAssetBrowser,
  type GlobalAssetBrowser,
} from "./shared-assets/global-asset-browser.js";
import {
  createSharedReferenceService,
  type SharedReferenceService,
} from "./shared-assets/shared-references.js";
import {
  createAssetUsageTracking,
  type AssetUsageTracking,
} from "./shared-assets/usage-tracking.js";
import {
  UNIFIED_CREATIVE_PROJECT_RELEASE_FLAG,
  UNIFIED_CREATIVE_PROJECT_VERSION,
  UNIFIED_SERVICE_IDS,
  type UnifiedProjectLifecycle,
  type CreativeWorkspaceKind,
} from "./types.js";
import {
  createProjectVerification,
  type ProjectVerification,
  type ProjectVerificationResult,
} from "./verification/project-verification.js";
import {
  createApprovalCenter,
  type ApprovalCenter,
} from "./workflow/approval-center.js";
import {
  createArchiveManager,
  type ArchiveManager,
} from "./workflow/archive-manager.js";
import {
  createDeliverableManager,
  type DeliverableManager,
} from "./workflow/deliverable-manager.js";
import {
  createGlobalTaskBoard,
  type GlobalTaskBoard,
} from "./workflow/global-task-board.js";
import {
  createReviewPipeline,
  type ReviewPipeline,
} from "./workflow/review-pipeline.js";
import {
  createVersionManager,
  type VersionManager,
} from "./workflow/version-manager.js";
import {
  createAudioWorkspaceIntegration,
  type AudioWorkspaceIntegration,
} from "./workspace-integration/audio-integration.js";
import {
  createCrossWorkspaceNavigation,
  type CrossWorkspaceNavigation,
} from "./workspace-integration/cross-workspace-navigation.js";
import {
  createDesignWorkspaceIntegration,
  type DesignWorkspaceIntegration,
} from "./workspace-integration/design-integration.js";
import {
  createSharedProjectContext,
  type SharedProjectContext,
} from "./workspace-integration/shared-project-context.js";
import {
  createVideoWorkspaceIntegration,
  type VideoWorkspaceIntegration,
} from "./workspace-integration/video-integration.js";

export interface UnifiedCreativeProjectOptions {
  readonly kernel?: StudioKernel;
  readonly shell?: StudioShell;
  readonly foundation?: ProjectAssetFoundation;
  readonly mediaEngine?: MediaEngine;
  readonly collaboration?: CollaborationFoundation;
  readonly video?: VideoEditingWorkspace;
  readonly audio?: AudioWorkspace;
  readonly design?: DesignWorkspace;
  readonly seedDefaults?: boolean;
}

export interface OpenUnifiedProjectInput {
  readonly projectId: string;
  readonly projectName: string;
  readonly actorId: string;
  readonly description?: string;
  /** Collaboration team workspace id (defaults to `collab-{projectId}`) */
  readonly collabWorkspaceId?: string;
}

export interface UnifiedCreativeProject {
  readonly version: string;
  readonly lifecycle: UnifiedProjectLifecycle;
  readonly kernel: StudioKernel;
  readonly shell: StudioShell;
  readonly foundation: ProjectAssetFoundation;
  readonly mediaEngine: MediaEngine;
  readonly collaboration: CollaborationFoundation;
  readonly video: VideoEditingWorkspace;
  readonly audio: AudioWorkspace;
  readonly design: DesignWorkspace;

  readonly sharedContext: SharedProjectContext;
  readonly dashboard: UnifiedProjectDashboard;
  readonly overview: ProjectOverviewService;
  readonly milestones: MilestoneService;
  readonly deliverables: DeliverableService;
  readonly sharedTimeline: SharedTimelineService;
  readonly sharedCalendar: SharedCalendarService;
  readonly projectHealth: ProjectHealthService;
  readonly globalAssets: GlobalAssetBrowser;
  readonly sharedRefs: SharedReferenceService;
  readonly crossLinks: CrossWorkspaceLinking;
  readonly dependencies: AssetDependencyService;
  readonly usageTracking: AssetUsageTracking;
  readonly videoIntegration: VideoWorkspaceIntegration;
  readonly audioIntegration: AudioWorkspaceIntegration;
  readonly designIntegration: DesignWorkspaceIntegration;
  readonly navigation: CrossWorkspaceNavigation;
  readonly taskBoard: GlobalTaskBoard;
  readonly reviewPipeline: ReviewPipeline;
  readonly approvalCenter: ApprovalCenter;
  readonly deliverableManager: DeliverableManager;
  readonly versionManager: VersionManager;
  readonly archiveManager: ArchiveManager;
  readonly exportCenter: UnifiedExportCenter;
  readonly multiExportQueue: MultiFormatExportQueue;
  readonly deliveryPackages: DeliveryPackageService;
  readonly activityDashboard: ActivityDashboard;
  readonly resourceUsage: ResourceUsageService;
  readonly timelineProgress: TimelineProgressService;
  readonly completionAnalytics: CompletionAnalytics;
  readonly a11y: UnifiedProjectA11y;
  readonly verification: ProjectVerification;

  boot(): void;
  shutdown(reason?: string): void;
  openProject(input: OpenUnifiedProjectInput): void;
  attachAllWorkspaces(): readonly CreativeWorkspaceKind[];
  openAllWorkspaceSessions(input?: {
    videoSessionId?: string;
    audioSessionId?: string;
    designSessionId?: string;
  }): void;
  verify(): ProjectVerificationResult;
  collabWorkspaceId(): string;
}

/**
 * Unified Creative Project — composition root (Release 0.4).
 * One project context hosting video, audio, and design workspaces on shared foundations.
 */
export function createUnifiedCreativeProject(
  options: UnifiedCreativeProjectOptions = {},
): UnifiedCreativeProject {
  const seedDefaults = options.seedDefaults !== false;

  const shell =
    options.shell ??
    createStudioShell({
      ...(options.kernel !== undefined ? { kernel: options.kernel } : {}),
      seedDefaults,
    });
  const kernel = shell.kernel;

  const foundation =
    options.foundation ??
    createProjectAssetFoundation({ shell, seedDefaults });

  const mediaEngine =
    options.mediaEngine ??
    createMediaEngine({ kernel, foundation, seedDefaults });

  const collaboration =
    options.collaboration ??
    createCollaborationFoundation({ shell, seedDefaults });

  const video =
    options.video ??
    createVideoEditingWorkspace({
      shell,
      foundation,
      mediaEngine,
      collaboration,
      seedDefaults,
    });

  const audio =
    options.audio ??
    createAudioWorkspace({
      shell,
      foundation,
      mediaEngine,
      collaboration,
      seedDefaults,
    });

  const design =
    options.design ??
    createDesignWorkspace({
      shell,
      foundation,
      mediaEngine,
      collaboration,
      seedDefaults,
    });

  const events: EventBus = kernel.events;
  let lifecycle: UnifiedProjectLifecycle = "created";
  let activeCollabWorkspaceId = "";

  const sharedContext = createSharedProjectContext();
  const milestones = createMilestoneService({ events });
  const deliverables = createDeliverableService({ events });
  const sharedTimeline = createSharedTimelineService({ events });
  const sharedCalendar = createSharedCalendarService({ events });
  const projectHealth = createProjectHealthService({
    milestones,
    deliverables,
  });
  const overview = createProjectOverviewService({
    foundation,
    milestones,
    deliverables,
    health: projectHealth,
  });
  const dashboard = createUnifiedProjectDashboard({
    overview,
    health: projectHealth,
    calendar: sharedCalendar,
    timeline: sharedTimeline,
  });

  const globalAssets = createGlobalAssetBrowser({ foundation });
  const sharedRefs = createSharedReferenceService({ events });
  const crossLinks = createCrossWorkspaceLinking({ events });
  const dependencies = createAssetDependencyService({ events });
  const usageTracking = createAssetUsageTracking({ events });

  const videoIntegration = createVideoWorkspaceIntegration({
    video,
    context: sharedContext,
    usage: usageTracking,
  });
  const audioIntegration = createAudioWorkspaceIntegration({
    audio,
    context: sharedContext,
  });
  const designIntegration = createDesignWorkspaceIntegration({
    design,
    context: sharedContext,
  });
  const navigation = createCrossWorkspaceNavigation({
    events,
    context: sharedContext,
  });

  const collabWorkspaceId = (): string => {
    if (!activeCollabWorkspaceId) {
      throw new Error("Unified project not open");
    }
    return activeCollabWorkspaceId;
  };

  const taskBoard = createGlobalTaskBoard({
    collaboration,
    context: sharedContext,
    collabWorkspaceId,
  });
  const reviewPipeline = createReviewPipeline({
    collaboration,
    context: sharedContext,
    collabWorkspaceId,
  });
  const approvalCenter = createApprovalCenter({
    collaboration,
    context: sharedContext,
  });
  const deliverableManager = createDeliverableManager({
    deliverables,
    context: sharedContext,
  });
  const versionManager = createVersionManager({
    foundation,
    context: sharedContext,
  });
  const archiveManager = createArchiveManager({
    foundation,
    context: sharedContext,
  });

  const deliveryPackages = createDeliveryPackageService({
    events,
    context: sharedContext,
  });
  const multiExportQueue = createMultiFormatExportQueue({
    events,
    foundation,
    context: sharedContext,
  });
  const exportCenter = createUnifiedExportCenter({
    packages: deliveryPackages,
    queue: multiExportQueue,
    context: sharedContext,
  });

  const activityDashboard = createActivityDashboard({
    collaboration,
    context: sharedContext,
    usage: usageTracking,
    collabWorkspaceId,
  });
  const resourceUsage = createResourceUsageService({
    foundation,
    context: sharedContext,
    usage: usageTracking,
  });
  const timelineProgress = createTimelineProgressService({
    context: sharedContext,
    milestones,
    deliverables,
    timeline: sharedTimeline,
  });
  const completionAnalytics = createCompletionAnalytics({
    context: sharedContext,
    health: projectHealth,
    progress: timelineProgress,
    resources: resourceUsage,
    tasks: taskBoard,
  });

  const a11y = createUnifiedProjectA11y();
  const verification = createProjectVerification();

  const api: UnifiedCreativeProject = {
    version: UNIFIED_CREATIVE_PROJECT_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    shell,
    foundation,
    mediaEngine,
    collaboration,
    video,
    audio,
    design,
    sharedContext,
    dashboard,
    overview,
    milestones,
    deliverables,
    sharedTimeline,
    sharedCalendar,
    projectHealth,
    globalAssets,
    sharedRefs,
    crossLinks,
    dependencies,
    usageTracking,
    videoIntegration,
    audioIntegration,
    designIntegration,
    navigation,
    taskBoard,
    reviewPipeline,
    approvalCenter,
    deliverableManager,
    versionManager,
    archiveManager,
    exportCenter,
    multiExportQueue,
    deliveryPackages,
    activityDashboard,
    resourceUsage,
    timelineProgress,
    completionAnalytics,
    a11y,
    verification,

    boot() {
      if (lifecycle === "booted") return;
      if (shell.lifecycle !== "booted") shell.boot();
      if (foundation.lifecycle !== "booted") foundation.boot();
      if (mediaEngine.lifecycle !== "booted") mediaEngine.boot();
      if (collaboration.lifecycle !== "booted") collaboration.boot();
      if (video.lifecycle !== "booted") video.boot();
      if (audio.lifecycle !== "booted") audio.boot();
      if (design.lifecycle !== "booted") design.boot();

      if (!kernel.featureFlags.has(UNIFIED_CREATIVE_PROJECT_RELEASE_FLAG)) {
        kernel.featureFlags.define({
          key: UNIFIED_CREATIVE_PROJECT_RELEASE_FLAG,
          description: "Unified Creative Project Release 0.4",
          defaultEnabled: true,
        });
      }
      kernel.featureFlags.set(UNIFIED_CREATIVE_PROJECT_RELEASE_FLAG, true);

      const registerService = (id: string, factory: () => unknown): void => {
        if (!kernel.services.has(id)) {
          kernel.services.register({ id, factory, singleton: true });
        }
      };
      registerService(UNIFIED_SERVICE_IDS.project, () => api);
      registerService(UNIFIED_SERVICE_IDS.dashboard, () => dashboard);
      registerService(UNIFIED_SERVICE_IDS.exportCenter, () => exportCenter);

      if (!kernel.health.listComponents().includes("unified-creative-project")) {
        kernel.health.register("unified-creative-project", () => {
          const healthy = lifecycle === "booted" || lifecycle === "created";
          return {
            componentId: "unified-creative-project",
            status: healthy ? "healthy" : "unhealthy",
            message: healthy ? "ok" : "not available",
            checkedAt: new Date(),
            details: {
              version: UNIFIED_CREATIVE_PROJECT_VERSION,
              lifecycle,
            },
          };
        });
      }

      if (!kernel.workspaces.has("unified-creative-project")) {
        kernel.workspaces.register({
          id: "unified-creative-project",
          name: "Unified Creative Project",
          kind: "project",
          lifecycle: "active",
        });
      }

      lifecycle = "booted";
      events.publish("unified.project.booted", {
        version: UNIFIED_CREATIVE_PROJECT_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle === "shutdown") return;
      design.shutdown(reason);
      audio.shutdown(reason);
      video.shutdown(reason);
      sharedContext.clear();
      lifecycle = "shutdown";
      events.publish("unified.project.shutdown", {
        reason: reason ?? "shutdown",
      });
    },

    openProject(input) {
      if (lifecycle !== "booted") {
        throw new Error("Boot unified creative project before opening");
      }
      if (!foundation.projects.has(input.projectId)) {
        foundation.projects.create({
          id: input.projectId,
          name: input.projectName,
          ownerId: input.actorId,
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
        });
      }

      activeCollabWorkspaceId =
        input.collabWorkspaceId ?? `collab-${input.projectId}`;

      if (!shell.workspaces.get(activeCollabWorkspaceId)) {
        shell.workspaces.create({
          id: activeCollabWorkspaceId,
          name: `${input.projectName} Team`,
          kind: "project",
        });
      }

      try {
        collaboration.team.addMember({
          workspaceId: activeCollabWorkspaceId,
          actorId: input.actorId,
          role: "owner",
        });
      } catch {
        // already a member
      }

      if (!collaboration.registry.has(`ctx-${input.projectId}`)) {
        collaboration.registry.register({
          id: `ctx-${input.projectId}`,
          name: input.projectName,
          workspaceId: activeCollabWorkspaceId,
          projectId: input.projectId,
        });
      }

      try {
        foundation.workspaceProjects.link(
          activeCollabWorkspaceId,
          input.projectId,
        );
      } catch {
        // already linked
      }

      sharedContext.open({
        projectId: input.projectId,
        projectName: input.projectName,
        actorId: input.actorId,
      });

      a11y.announce(`Opened unified project ${input.projectName}`);
      events.publish("unified.project.opened", {
        projectId: input.projectId,
        actorId: input.actorId,
      });
    },

    attachAllWorkspaces() {
      const ctx = sharedContext.get();
      if (!ctx) throw new Error("Open a project first");
      videoIntegration.attach(ctx.projectId);
      audioIntegration.attach(ctx.projectId);
      designIntegration.attach(ctx.projectId);
      a11y.announce("Attached video, audio, and design workspaces");
      return sharedContext.get()!.attachedWorkspaces;
    },

    openAllWorkspaceSessions(input = {}) {
      const ctx = sharedContext.get();
      if (!ctx) throw new Error("Open a project first");
      if (ctx.attachedWorkspaces.length < 3) {
        this.attachAllWorkspaces();
      }
      videoIntegration.openEditingSession({
        sessionId: input.videoSessionId ?? `vid-${ctx.projectId}`,
        timelineId: `tl-video-${ctx.projectId}`,
        timelineName: `${ctx.projectName} Video`,
      });
      audioIntegration.openEditingSession({
        sessionId: input.audioSessionId ?? `aud-${ctx.projectId}`,
        timelineId: `tl-audio-${ctx.projectId}`,
        timelineName: `${ctx.projectName} Audio`,
      });
      designIntegration.openEditingSession({
        sessionId: input.designSessionId ?? `des-${ctx.projectId}`,
        documentId: `doc-${ctx.projectId}`,
        documentName: `${ctx.projectName} Design`,
      });
      a11y.announce("Opened sessions in all workspaces");
    },

    verify() {
      return verification.verify(api);
    },

    collabWorkspaceId,
  };

  return api;
}
