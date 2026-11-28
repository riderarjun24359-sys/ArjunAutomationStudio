import type { ScheduledAutomation, AutomationExecution } from "../../automation/automation-engine";

export {};

declare global {
  interface Window {
    churchOS?: {
      platform: string;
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
      saveSecret: (key: "obs.password" | "openlp.password" | "youtube.stream-key" | "facebook.stream-key", value: string) => Promise<{ saved: true }>;
      getSecret: (key: "obs.password" | "openlp.password" | "youtube.stream-key" | "facebook.stream-key") => Promise<string | null>;
      deleteSecret: (key: "obs.password" | "openlp.password" | "youtube.stream-key" | "facebook.stream-key") => Promise<boolean>;
    };
  }
}
