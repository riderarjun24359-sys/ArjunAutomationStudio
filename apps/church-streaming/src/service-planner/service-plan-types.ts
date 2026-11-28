export type ServicePlanCategory =
  | "sunday-worship" | "prayer-meeting" | "youth-service"
  | "special-event" | "funeral" | "conference" | "custom";

export type ServiceCueKind =
  | "welcome" | "worship" | "prayer" | "scripture" | "sermon"
  | "offering" | "announcement" | "media" | "transition" | "closing" | "custom";

export interface ServicePlanItem {
  id: string;
  title: string;
  kind: ServiceCueKind;
  durationMinutes: number;
  owner: string;
  sceneName: string;
  notes: string;
}

export interface ServicePlan {
  id: string;
  title: string;
  category: ServicePlanCategory;
  description: string;
  items: ServicePlanItem[];
  updatedAt?: string;
}

export const SERVICE_PLAN_CATEGORIES: ServicePlanCategory[] = [
  "sunday-worship", "prayer-meeting", "youth-service", "special-event", "funeral", "conference", "custom",
];

export const SERVICE_CUE_KINDS: ServiceCueKind[] = [
  "welcome", "worship", "prayer", "scripture", "sermon", "offering",
  "announcement", "media", "transition", "closing", "custom",
];

export function getServicePlanDuration(plan: Pick<ServicePlan, "items">): number {
  return plan.items.reduce((total, item) => total + item.durationMinutes, 0);
}

export function getServicePlanTimeline(plan: Pick<ServicePlan, "items">) {
  let elapsed = 0;
  return plan.items.map((item, index) => {
    const startMinute = elapsed;
    elapsed += item.durationMinutes;
    return { ...item, order: index + 1, startMinute, endMinute: elapsed };
  });
}
