import {
  VISION_FLOW_STAGES,
  type VisionFlowStage,
} from "./types.js";

export interface VisionFlowNode {
  readonly stage: VisionFlowStage;
  readonly label: string;
  readonly route: string;
  readonly next?: VisionFlowStage;
}

export interface VisionFlow {
  stages(): readonly VisionFlowStage[];
  nodes(): readonly VisionFlowNode[];
  node(stage: VisionFlowStage): VisionFlowNode | undefined;
  /** Returns true when every stage has a mapped product route */
  isFullyWired(): boolean;
}

const NODES: readonly VisionFlowNode[] = [
  {
    stage: "learn",
    label: "Learn",
    route: "/creator/learn",
    next: "create",
  },
  {
    stage: "create",
    label: "Create",
    route: "/workspace",
    next: "collaborate",
  },
  {
    stage: "collaborate",
    label: "Collaborate",
    route: "/settings/enterprise",
    next: "deliver",
  },
  {
    stage: "deliver",
    label: "Deliver",
    route: "/workspace/export",
    next: "publish",
  },
  {
    stage: "publish",
    label: "Publish",
    route: "/marketplace/publish",
    next: "portfolio",
  },
  {
    stage: "portfolio",
    label: "Build Portfolio",
    route: "/portfolio",
    next: "sell",
  },
  {
    stage: "sell",
    label: "Sell",
    route: "/marketplace",
    next: "grow",
  },
  {
    stage: "grow",
    label: "Grow",
    route: "/analytics",
  },
];

/**
 * Vision flow graph — product wiring contract for the Forge UI shell.
 */
export function createVisionFlow(): VisionFlow {
  const byStage = new Map(NODES.map((n) => [n.stage, n]));

  return {
    stages: () => VISION_FLOW_STAGES,
    nodes: () => NODES,
    node: (stage) => byStage.get(stage),
    isFullyWired() {
      return VISION_FLOW_STAGES.every((s) => {
        const n = byStage.get(s);
        return Boolean(n?.route && n.route.startsWith("/"));
      });
    },
  };
}
