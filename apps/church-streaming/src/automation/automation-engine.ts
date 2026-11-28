export type ServiceAutomationAction =
  | { type: "switch-scene"; sceneName: string }
  | { type: "start-recording" }
  | { type: "stop-recording" }
  | { type: "start-stream" }
  | { type: "stop-stream" };

export interface ScheduledAutomation {
  id: string;
  title: string;
  runAt: string;
  action: ServiceAutomationAction;
  enabled: boolean;
  requiresApproval: boolean;
}

export interface AutomationExecution {
  id: string;
  status: "completed" | "skipped" | "failed";
  message: string;
  executedAt: string;
}

export interface AutomationRuntime {
  armed: boolean;
  isConnected: boolean;
  streamActive: boolean;
  recordingActive: boolean;
  now?: Date;
}

/**
 * Local-first scheduler. It never starts a stream automatically: stream start
 * always requires an explicit operator approval at execution time.
 * The host application must remain open for schedules to run.
 */
export function getDueAutomations(
  schedules: ScheduledAutomation[],
  runtime: AutomationRuntime,
  alreadyExecuted: ReadonlySet<string>,
): ScheduledAutomation[] {
  if (!runtime.armed || !runtime.isConnected) return [];
  const now = (runtime.now ?? new Date()).getTime();
  return schedules
    .filter((item) => item.enabled && !alreadyExecuted.has(item.id))
    .filter((item) => {
      const due = Date.parse(item.runAt);
      return Number.isFinite(due) && due <= now;
    })
    .sort((a, b) => Date.parse(a.runAt) - Date.parse(b.runAt));
}

export function validateAutomation(item: ScheduledAutomation): string | null {
  if (!item.id.trim()) return "Automation ID is required.";
  if (!item.title.trim()) return "Give this automation a name.";
  if (!Number.isFinite(Date.parse(item.runAt))) return "Choose a valid date and time.";
  if (item.action.type === "switch-scene" && !item.action.sceneName.trim()) return "Choose an OBS scene.";
  if (item.action.type === "start-stream" && !item.requiresApproval) {
    return "Starting a live stream must always require operator approval.";
  }
  return null;
}

export function canExecuteAutomation(
  item: ScheduledAutomation,
  runtime: AutomationRuntime,
  operatorApproved = false,
): { allowed: boolean; reason?: string } {
  if (!runtime.armed) return { allowed: false, reason: "Automation is not armed." };
  if (!runtime.isConnected) return { allowed: false, reason: "OBS is disconnected." };
  if (item.action.type === "start-stream" && item.requiresApproval && !operatorApproved) {
    return { allowed: false, reason: "Operator approval is required before going live." };
  }
  if (item.action.type === "start-stream" && runtime.streamActive) {
    return { allowed: false, reason: "Stream is already active." };
  }
  if (item.action.type === "stop-stream" && !runtime.streamActive) {
    return { allowed: false, reason: "Stream is not active." };
  }
  if (item.action.type === "start-recording" && runtime.recordingActive) {
    return { allowed: false, reason: "Recording is already active." };
  }
  if (item.action.type === "stop-recording" && !runtime.recordingActive) {
    return { allowed: false, reason: "Recording is not active." };
  }
  return { allowed: true };
}

export function retryDelayMs(attempt: number): number {
  const safeAttempt = Math.max(0, Math.min(8, Math.floor(attempt)));
  return Math.min(60_000, 1_000 * 2 ** safeAttempt);
}
