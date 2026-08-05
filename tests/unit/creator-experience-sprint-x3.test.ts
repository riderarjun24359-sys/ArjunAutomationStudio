import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createExperiencePolicy } from "../../src/creator-experience/core/experience-policy.js";
import { createTipStore } from "../../src/creator-experience/core/tip-store.js";
import { createFirstRunExperience } from "../../src/creator-experience/onboarding/first-run-experience.js";
import { createCommandSearchEverywhere } from "../../src/creator-experience/productivity/command-search-everywhere.js";
import { createOneClickProjectSetup } from "../../src/creator-experience/workflow/one-click-project-setup.js";
import { createProjectChecklists } from "../../src/creator-experience/workflow/project-checklists.js";
import { createAutomaticAssetOrganization } from "../../src/creator-experience/workflow/automatic-asset-organization.js";
import { createContextualTips } from "../../src/creator-experience/help/contextual-tips.js";
import { createEmptyStateImprovements } from "../../src/creator-experience/quality/empty-state-improvements.js";
import { createErrorRecoveryUx } from "../../src/creator-experience/quality/error-recovery-ux.js";
import { createUserPreferences } from "../../src/creator-experience/customization/user-preferences.js";
import { createAccessibilityProfiles } from "../../src/creator-experience/customization/accessibility-profiles.js";
import { createCreatorExperienceA11y } from "../../src/creator-experience/accessibility/a11y.js";
import {
  CEX_MODULE_IDS,
  type Tip,
} from "../../src/creator-experience/types.js";

describe("Creator Experience Excellence Sprint X.3 unit", () => {
  it("encodes experience policy rules", () => {
    const policy = createExperiencePolicy();
    expect(policy.everyWorkflowReducesClicks).toBe(true);
    expect(policy.everyScreenReducesConfusion).toBe(true);
    expect(policy.everyInteractionSavesTime).toBe(true);
    expect(policy.humanFirst).toBe(true);
    expect(policy.professionalFirst).toBe(true);
    expect(policy.neverInterruptUsers).toBe(true);
    expect(policy.everyTipDismissible).toBe(true);
    expect(policy.neverBlocking).toBe(true);
    expect(policy.alignWithSil).toBe(true);
    expect(policy.describe().length).toBe(6);
  });

  it("proposes only dismissible non-blocking tips", () => {
    const events = createEventBus();
    const policy = createExperiencePolicy();
    const store = createTipStore({ events, policy });
    const tip = store.propose({
      domain: "help",
      sourceModule: CEX_MODULE_IDS.contextualTips,
      title: "Tip",
      body: "Optional help",
    });
    expect(tip.dismissible).toBe(true);
    expect(tip.blocking).toBe(false);
    expect(store.dismiss(tip.id)?.status).toBe("dismissed");
    expect(store.list({ status: "active" })).toHaveLength(0);
  });

  it("rejects policy-violating tips", () => {
    const policy = createExperiencePolicy();
    const bad = {
      id: "x",
      domain: "help",
      sourceModule: "t",
      title: "t",
      body: "m",
      dismissible: false,
      blocking: true,
      status: "active",
      createdAt: new Date(),
      tags: [],
      relatedActionIds: [],
      a11y: {
        ariaLabel: "x",
        polite: true,
        role: "status",
        dismissLabel: "d",
      },
    } as unknown as Tip;
    expect(() => policy.assertTip(bad)).toThrow(/dismissible/);
  });

  it("reduces clicks via first-run skip and one-click setup", () => {
    const events = createEventBus();
    const tips = createTipStore({
      events,
      policy: createExperiencePolicy(),
    });
    const firstRun = createFirstRunExperience({ events, tips });
    firstRun.start();
    const skip = firstRun.skip();
    expect(skip.estimatedClicksSaved).toBeGreaterThan(0);
    expect(firstRun.isComplete()).toBe(true);

    const setup = createOneClickProjectSetup({ events });
    const { result, action } = setup.setup({ name: "Demo" });
    expect(result.foldersCreated.length).toBeGreaterThanOrEqual(4);
    expect(action.estimatedClicksSaved).toBeGreaterThanOrEqual(10);
  });

  it("searches commands and organizes assets", () => {
    const events = createEventBus();
    const cmds = createCommandSearchEverywhere({ events });
    expect(cmds.search("help").length).toBeGreaterThan(0);
    expect(cmds.invoke("cmd.help-search")?.kind).toBe("run_command");

    const org = createAutomaticAssetOrganization({ events });
    const plans = org.plan([
      { id: "a1", name: "clip.mp4", kind: "video" },
      { id: "a2", name: "vox.wav", kind: "audio" },
    ]);
    expect(plans[0]?.suggestedFolder).toBe("footage");
    expect(org.apply(plans).kind).toBe("organize_assets");
  });

  it("advances checklists and recovers errors", () => {
    const events = createEventBus();
    const checklists = createProjectChecklists({ events });
    const chk = checklists.create("p1");
    const item = chk.items[0]!;
    checklists.toggleItem(chk.id, item.id);
    expect(checklists.progress(chk.id).completed).toBe(1);

    const recovery = createErrorRecoveryUx({ events });
    const action = recovery.recover("export_failed");
    expect(action.kind).toBe("recover_error");
    expect(recovery.forCode("export_failed").recoverable).toBe(true);
  });

  it("improves empty states and preferences", () => {
    const empty = createEmptyStateImprovements();
    expect(empty.forContext("projects").primaryActionLabel).toBeTruthy();

    const events = createEventBus();
    const prefs = createUserPreferences({ events });
    prefs.set("cex.density", "compact");
    expect(prefs.get("cex.density", "comfortable")).toBe("compact");
    expect(prefs.applyProfile("prefs-pro-minimal")?.kind).toBe("apply_preset");

    const a11y = createCreatorExperienceA11y();
    const profiles = createAccessibilityProfiles({ events, a11y });
    profiles.apply("a11y-reduced-motion");
    expect(a11y.reducedMotion()).toBe(true);
  });

  it("surfaces contextual tips", () => {
    const events = createEventBus();
    const tips = createTipStore({
      events,
      policy: createExperiencePolicy(),
    });
    const contextual = createContextualTips({ tips });
    const tip = contextual.tipForContext("empty_timeline");
    expect(tip.dismissible).toBe(true);
    expect(contextual.active().length).toBe(1);
  });
});
