/**
 * Product module registry — metadata and capability placeholders only (M0–M13).
 * Does not host business module implementations.
 */

export type ProductModuleId =
  | "M0"
  | "M1"
  | "M2"
  | "M3"
  | "M4"
  | "M5"
  | "M6"
  | "M7"
  | "M8"
  | "M9"
  | "M10"
  | "M11"
  | "M12"
  | "M13";

export interface ModuleCapability {
  readonly id: string;
  readonly description: string;
}

export interface ProductModuleDefinition {
  readonly id: ProductModuleId;
  readonly name: string;
  readonly role: string;
  readonly capabilities: readonly ModuleCapability[];
  readonly status: "placeholder" | "kernel" | "planned";
}

export interface ModuleRegistry {
  register(definition: ProductModuleDefinition): void;
  get(id: ProductModuleId): ProductModuleDefinition | undefined;
  list(): readonly ProductModuleDefinition[];
  has(id: ProductModuleId): boolean;
  size(): number;
  clear(): void;
}

export function createModuleRegistry(): ModuleRegistry {
  const modules = new Map<ProductModuleId, ProductModuleDefinition>();

  return {
    register(definition) {
      if (modules.has(definition.id)) {
        throw new Error(`Module already registered: ${definition.id}`);
      }
      modules.set(definition.id, Object.freeze({ ...definition }));
    },

    get(id) {
      return modules.get(id);
    },

    list() {
      return Object.freeze([...modules.values()]);
    },

    has(id) {
      return modules.has(id);
    },

    size() {
      return modules.size;
    },

    clear() {
      modules.clear();
    },
  };
}

/** Seed M0 as the only live kernel module; others remain planned placeholders. */
export function seedCoreModulePlaceholders(registry: ModuleRegistry): void {
  const placeholders: ProductModuleDefinition[] = [
    {
      id: "M0",
      name: "Studio Kernel",
      role: "Shared substrate: workspaces, ownership hooks, registries, events",
      status: "kernel",
      capabilities: [
        { id: "registries", description: "Compose kernel registries" },
        { id: "events", description: "In-process event bus" },
        { id: "health", description: "Aggregate component health" },
        {
          id: "workspace-framework",
          description:
            "Studio shell, navigation, layout/dock/panel/window, commands, prefs, theme, a11y (Sprint 12)",
        },
        {
          id: "project-asset-foundation",
          description:
            "Projects, folders, assets, metadata, tags, search, versions, queues, favorites, collections, archive (Sprint 13)",
        },
        {
          id: "media-engine-foundation",
          description:
            "Media registry, pipeline, metadata/thumb/preview/proxy stubs, format/codec/resolution catalogs, timeline data model, queue/status/diagnostics/health (Sprint 14)",
        },
        {
          id: "collaboration-review-foundation",
          description:
            "Team membership, roles/permissions, comments, annotations, review sessions, approvals, tasks, presence, notifications, mentions, history, audit, health (Sprint 15)",
        },
        {
          id: "e2e-creator-workflow",
          description:
            "End-to-end creator delivery workflow orchestration: project → import → validate → organize → work queue → tasks → review readiness → deliverable package → export → archive (Sprint 17)",
        },
        {
          id: "video-editing-workspace",
          description:
            "Video Editing Workspace V1: timeline session, tracks/clips, trim/split/ripple, preview/inspector, undo/autosave (Sprint 18)",
        },
      ],
    },
    {
      id: "M1",
      name: "Work Truth System",
      role: "Version identity and publish pins",
      status: "planned",
      capabilities: [
        {
          id: "version-history-hooks",
          description:
            "Asset revision chain hooks (Sprint 13 Version History foundation)",
        },
      ],
    },
    {
      id: "M3",
      name: "Decision System",
      role: "Owned review cycles, approval routing, decision rights",
      status: "kernel",
      capabilities: [
        {
          id: "collaboration-review-foundation",
          description:
            "Review sessions, approval workflow, comments/annotations, review history (Sprint 15)",
        },
      ],
    },
    {
      id: "M5",
      name: "Asset Continuum",
      role: "Asset registry, metadata, tagging, search, archive continuum",
      status: "kernel",
      capabilities: [
        {
          id: "project-asset-foundation",
          description:
            "In-memory project & asset foundation services (Sprint 13)",
        },
      ],
    },
    {
      id: "M6",
      name: "Production Logistics",
      role: "Media movement, proxies, processing orchestration adjacency",
      status: "kernel",
      capabilities: [
        {
          id: "media-engine-foundation",
          description:
            "Headless media engine foundation: registry, pipeline, proxies, timeline model (Sprint 14)",
        },
      ],
    },
    {
      id: "M8",
      name: "Collaboration Boundary",
      role: "Team membership, roles, presence, external collaboration boundary hooks",
      status: "kernel",
      capabilities: [
        {
          id: "collaboration-review-foundation",
          description:
            "Team workspace membership, role/permission layer, presence, audit trail (Sprint 15)",
        },
      ],
    },
    {
      id: "M13",
      name: "Extension Fabric",
      role: "Governed automation packages (registration hooks only in Sprint 10)",
      status: "planned",
      capabilities: [],
    },
  ];

  for (const def of placeholders) {
    if (!registry.has(def.id)) {
      registry.register(def);
    }
  }
}
