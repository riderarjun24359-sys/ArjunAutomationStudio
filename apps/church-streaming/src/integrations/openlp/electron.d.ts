import type { ServicePlan } from "../../service-planner/service-plan-types";
import type { ScheduledAutomation, AutomationExecution, ServiceAutomationAction } from "../../automation/automation-engine";

export {};

type SystemDiagnostics = { generatedAt: string; app: { name: string; diagnosticVersion: number }; system: { platform: string; architecture: string; osRelease: string; cpuCoreCount: number; totalMemoryBytes: number; freeMemoryBytes: number; uptimeSeconds: number }; storage: { available: boolean; totalBytes: number | null; freeBytes: number | null }; network: { detectedInterfaceCount: number; nonLoopbackInterfaceCount: number; internetConnectivityVerified: false; note: string }; privacy: Record<string, boolean> };
type MediaLibraryItem = { id: string; name: string; category: string; tags: string[]; license: string; attribution: string; size: number; checksum: string; extension: string; importedAt: string };

declare global {
  interface Window {
    churchOS?: {
      platform: string;
      getSystemDiagnostics: () => Promise<SystemDiagnostics>;
      exportSystemDiagnostics: () => Promise<{ saved: boolean }>;
      listMedia: () => Promise<MediaLibraryItem[]>;
      importMedia: (metadata: Partial<Pick<MediaLibraryItem, "name" | "category" | "license" | "attribution">> & { tags?: string[] }) => Promise<Array<MediaLibraryItem & { duplicate: boolean }>>;
      updateMedia: (id: string, metadata: Partial<Pick<MediaLibraryItem, "name" | "category" | "license" | "attribution" | "tags">>) => Promise<MediaLibraryItem>;
      removeMedia: (id: string) => Promise<boolean>;
      listServicePlans: () => Promise<ServicePlan[]>;
      saveServicePlan: (plan: ServicePlan) => Promise<ServicePlan | undefined>;
      deleteServicePlan: (id: string) => Promise<boolean>;
      openLpRequest: (request: {
        endpoint: string;
        route: string;
        method: "GET" | "POST";
        token?: string;
        body?: unknown;
      }) => Promise<unknown>;
      listSchedules: () => Promise<ScheduledAutomation[]>;
      saveSchedule: (schedule: ScheduledAutomation) => Promise<ScheduledAutomation>;
      deleteSchedule: (id: string) => Promise<boolean>;
      listExecutions: () => Promise<AutomationExecution[]>;
      appendExecution: (execution: AutomationExecution) => Promise<AutomationExecution[]>;
      listAutomationClaims: () => Promise<Array<{
        executionId: string;
        scheduleId: string;
        title: string;
        status: "claimed" | "executing" | "succeeded" | "skipped" | "failed" | "needs-review";
        claimedAt: string;
        updatedAt: string;
        message: string;
        acknowledgedAt: string | null;
        originalRunAt: string | null;
        action: ServiceAutomationAction | null;
      }>>;
      acknowledgeAutomationClaim: (executionId: string) => Promise<unknown>;
      rescheduleAutomationClaim: (executionId: string, newScheduleId: string, runAt: string) => Promise<ScheduledAutomation | undefined>;
      listAutomationControlAudit: () => Promise<Array<{ id: string; paused: boolean; changedAt: string }>>;
      getAutomationStatus: () => Promise<{
        paused: boolean; pauseUpdatedAt: string | null; armed: boolean; connected: boolean;
        stopped: boolean; lastTickAt: string | null; lastTickResult: string;
        nextDueAt: string | null; enabledScheduleCount: number;
      }>;
      setAutomationPaused: (paused: boolean) => Promise<{
        paused: boolean; pauseUpdatedAt: string | null; armed: boolean; connected: boolean;
        stopped: boolean; lastTickAt: string | null; lastTickResult: string;
        nextDueAt: string | null; enabledScheduleCount: number;
      }>;
      setAutomationArmed: (armed: boolean) => Promise<boolean>;
      updateAutomationRuntime: (runtime: {
        connected: boolean;
        streamActive: boolean;
        recordingActive: boolean;
      }) => Promise<{ connected: boolean; streamActive: boolean; recordingActive: boolean; armed: boolean }>;
      onAutomationExecute: (callback: (payload: {
        executionId: string;
        scheduleId: string;
        title: string;
        action: ServiceAutomationAction;
        requiresApproval: boolean;
      }) => void) => () => void;
      reportAutomationResult: (result: {
        executionId: string;
        status: "succeeded" | "skipped" | "needs-review";
        message: string;
      }) => void;
      saveSecret: (key: "obs.password" | "openlp.password" | "youtube.stream-key" | "facebook.stream-key", value: string) => Promise<{ saved: true }>;
      getSecret: (key: "obs.password" | "openlp.password" | "youtube.stream-key" | "facebook.stream-key") => Promise<string | null>;
      deleteSecret: (key: "obs.password" | "openlp.password" | "youtube.stream-key" | "facebook.stream-key") => Promise<boolean>;
    };
  }
}
