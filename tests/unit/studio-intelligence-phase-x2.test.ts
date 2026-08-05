import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createDuplicateAssetDetection } from "../../src/studio-intelligence/asset/duplicate-asset-detection.js";
import { createIntelligencePolicy } from "../../src/studio-intelligence/core/intelligence-policy.js";
import { createSuggestionStore } from "../../src/studio-intelligence/core/suggestion-store.js";
import { createDeadlineRiskAnalyzer } from "../../src/studio-intelligence/project/deadline-risk-analyzer.js";
import { createProjectHealthEngine } from "../../src/studio-intelligence/project/project-health-engine.js";
import { createAccessibilitySuggestions } from "../../src/studio-intelligence/quality/accessibility-suggestions.js";
import { createNamingConventionChecker } from "../../src/studio-intelligence/quality/naming-convention-checker.js";
import { createDeliveryChecklist } from "../../src/studio-intelligence/quality/delivery-checklist.js";
import { createRepetitiveTaskDetection } from "../../src/studio-intelligence/productivity/repetitive-task-detection.js";
import { createPortfolioSuggestions } from "../../src/studio-intelligence/creator/portfolio-suggestions.js";
import { createCreatorProgressDashboard } from "../../src/studio-intelligence/creator/creator-progress-dashboard.js";
import {
  SIL_MODULE_IDS,
  type Suggestion,
} from "../../src/studio-intelligence/types.js";

describe("Studio Intelligence Layer Phase X.2 unit", () => {
  it("encodes SIL policy rules", () => {
    const policy = createIntelligencePolicy();
    expect(policy.neverInterruptUsers).toBe(true);
    expect(policy.neverReplaceHumanCreativity).toBe(true);
    expect(policy.contextualAssistanceOnly).toBe(true);
    expect(policy.everySuggestionDismissible).toBe(true);
    expect(policy.noMandatoryAi).toBe(true);
    expect(policy.humanFinalControl).toBe(true);
    expect(policy.allowCloudAi).toBe(false);
    expect(policy.allowLlmPrompts).toBe(false);
    expect(policy.isAssistanceOptional()).toBe(true);
    expect(policy.describe().length).toBe(6);
  });

  it("proposes only dismissible non-blocking suggestions", () => {
    const events = createEventBus();
    const policy = createIntelligencePolicy();
    const store = createSuggestionStore({ events, policy });
    const s = store.propose({
      category: "project",
      sourceModule: SIL_MODULE_IDS.projectHealth,
      priority: "high",
      title: "Test",
      message: "Optional help",
    });
    expect(s.dismissible).toBe(true);
    expect(s.blocking).toBe(false);
    expect(s.a11y.dismissLabel).toBeTruthy();
    const dismissed = store.dismiss(s.id);
    expect(dismissed?.status).toBe("dismissed");
    expect(store.list({ status: "active" })).toHaveLength(0);
  });

  it("rejects policy-violating suggestions", () => {
    const policy = createIntelligencePolicy();
    const bad = {
      id: "x",
      category: "project",
      sourceModule: "t",
      priority: "low",
      title: "t",
      message: "m",
      dismissible: false,
      blocking: true,
      status: "active",
      createdAt: new Date(),
      tags: [],
      relatedEntityIds: [],
      a11y: {
        ariaLabel: "x",
        polite: true,
        role: "status",
        dismissLabel: "d",
      },
    } as unknown as Suggestion;
    expect(() => policy.assertSuggestion(bad)).toThrow(/dismissible/);
  });

  it("analyzes project health and deadline risk", () => {
    const events = createEventBus();
    const store = createSuggestionStore({
      events,
      policy: createIntelligencePolicy(),
    });
    const now = new Date("2026-08-05T00:00:00Z");
    createProjectHealthEngine().analyze(
      {
        project: {
          projectId: "p1",
          name: "Demo",
          milestonesTotal: 4,
          milestonesCompleted: 0,
          deliverablesTotal: 2,
          deliverablesReady: 0,
          tasksOpen: 10,
          tasksCompleted: 1,
          pendingReviews: 0,
          completedReviews: 0,
          exportJobsQueued: 0,
          exportJobsCompleted: 0,
          workspacesActive: ["video"],
        },
      },
      store,
    );
    expect(store.activeCount()).toBeGreaterThan(0);

    store.clear();
    createDeadlineRiskAnalyzer().analyze(
      {
        project: {
          projectId: "p1",
          name: "Demo",
          deadlineAt: new Date("2026-08-06T00:00:00Z"),
          now,
          milestonesTotal: 1,
          milestonesCompleted: 0,
          deliverablesTotal: 1,
          deliverablesReady: 0,
          tasksOpen: 5,
          tasksCompleted: 0,
          pendingReviews: 0,
          completedReviews: 0,
          exportJobsQueued: 0,
          exportJobsCompleted: 0,
          workspacesActive: ["video"],
        },
      },
      store,
    );
    expect(
      store.list({ sourceModule: SIL_MODULE_IDS.deadlineRisk }).length,
    ).toBeGreaterThan(0);
  });

  it("detects duplicate and naming issues", () => {
    const events = createEventBus();
    const store = createSuggestionStore({
      events,
      policy: createIntelligencePolicy(),
    });
    createDuplicateAssetDetection().analyze(
      {
        assets: [
          { id: "a1", name: "clip.mp4", kind: "video", contentHash: "h1" },
          { id: "a2", name: "clip-copy.mp4", kind: "video", contentHash: "h1" },
        ],
      },
      store,
    );
    expect(store.activeCount()).toBeGreaterThan(0);

    store.clear();
    createNamingConventionChecker().analyze(
      {
        assets: [{ id: "a3", name: "Bad Name!!!", kind: "video" }],
        namingPattern: /^[a-z0-9_-]+$/i,
      },
      store,
    );
    expect(store.activeCount()).toBe(1);
  });

  it("covers productivity, quality a11y, and creator modules", () => {
    const events = createEventBus();
    const store = createSuggestionStore({
      events,
      policy: createIntelligencePolicy(),
    });
    createRepetitiveTaskDetection().analyze(
      { activities: [{ action: "split", count: 9 }] },
      store,
    );
    createAccessibilitySuggestions().analyze(
      {
        assets: [{ id: "i1", name: "hero", kind: "image" }],
        activeWorkspace: "video",
        project: {
          projectId: "p1",
          name: "Demo",
          milestonesTotal: 0,
          milestonesCompleted: 0,
          deliverablesTotal: 1,
          deliverablesReady: 1,
          tasksOpen: 0,
          tasksCompleted: 1,
          pendingReviews: 0,
          completedReviews: 0,
          exportJobsQueued: 0,
          exportJobsCompleted: 0,
          workspacesActive: ["video"],
        },
      },
      store,
    );
    createPortfolioSuggestions().analyze(
      {
        creator: {
          creatorId: "c1",
          portfolioItemCount: 0,
          publishedListings: 0,
          certifications: [],
          skills: ["video"],
        },
        project: {
          projectId: "p1",
          name: "Demo",
          milestonesTotal: 0,
          milestonesCompleted: 0,
          deliverablesTotal: 1,
          deliverablesReady: 1,
          tasksOpen: 0,
          tasksCompleted: 1,
          pendingReviews: 0,
          completedReviews: 0,
          exportJobsQueued: 0,
          exportJobsCompleted: 0,
          workspacesActive: ["video"],
        },
      },
      store,
    );
    const checklist = createDeliveryChecklist().buildChecklist({
      project: {
        projectId: "p1",
        name: "Demo",
        milestonesTotal: 0,
        milestonesCompleted: 0,
        deliverablesTotal: 1,
        deliverablesReady: 0,
        tasksOpen: 1,
        tasksCompleted: 0,
        pendingReviews: 1,
        completedReviews: 0,
        exportJobsQueued: 0,
        exportJobsCompleted: 0,
        workspacesActive: [],
      },
      assets: [{ id: "m1", name: "x", kind: "video", missing: true }],
    });
    expect(checklist.some((i) => !i.done)).toBe(true);
    const dash = createCreatorProgressDashboard().snapshot({
      creator: {
        creatorId: "c1",
        portfolioItemCount: 1,
        publishedListings: 0,
        certifications: [],
        skills: ["video"],
      },
    });
    expect(dash?.readinessScore).toBeGreaterThan(0);
    expect(store.activeCount()).toBeGreaterThan(0);
    for (const s of store.list({ status: "active" })) {
      expect(s.dismissible).toBe(true);
      expect(s.blocking).toBe(false);
    }
  });
});
