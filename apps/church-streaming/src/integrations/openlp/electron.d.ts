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
    };
  }
}
