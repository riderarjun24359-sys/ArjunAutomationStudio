import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createReviewSessions } from "../../src/collaboration/review-sessions/review-sessions.js";
import { createApprovalWorkflow } from "../../src/collaboration/approval-workflow/approval-workflow.js";
import { createTaskAssignment } from "../../src/collaboration/task-assignment/task-assignment.js";
import { createReviewHistory } from "../../src/collaboration/review-history/review-history.js";

describe("Review sessions, approvals, tasks, history", () => {
  it("opens and closes review sessions with targets and participants", () => {
    const sessions = createReviewSessions({ events: createEventBus() });
    const session = sessions.open({
      title: "Cut review",
      workspaceId: "ws-1",
      openedBy: "alice",
      targets: [{ kind: "version", id: "v1" }],
      participants: ["bob"],
    });

    expect(session.status).toBe("open");
    expect(session.participants).toContain("alice");
    expect(session.participants).toContain("bob");
    sessions.close(session.id, "alice");
    expect(sessions.get(session.id)?.status).toBe("closed");
  });

  it("runs approval state machine submit → approve / request-changes", () => {
    const approvals = createApprovalWorkflow({ events: createEventBus() });
    const a = approvals.create({
      sessionId: "s1",
      target: { kind: "version", id: "v1" },
      createdBy: "alice",
    });

    approvals.submit(a.id, "alice");
    expect(approvals.get(a.id)?.state).toBe("submitted");

    approvals.requestChanges(a.id, "bob", "Tighten pacing");
    expect(approvals.get(a.id)?.state).toBe("changes_requested");

    approvals.submit(a.id, "alice");
    approvals.approve(a.id, "bob", "LGTM");
    expect(approvals.get(a.id)?.state).toBe("approved");
    expect(() => approvals.reject(a.id, "bob")).toThrow(/terminal/);
  });

  it("creates assigns and completes tasks", () => {
    const tasks = createTaskAssignment({ events: createEventBus() });
    const task = tasks.create({
      title: "Address notes",
      workspaceId: "ws-1",
      createdBy: "alice",
    });
    expect(task.status).toBe("open");
    tasks.assign(task.id, "carol", "alice");
    expect(tasks.get(task.id)?.status).toBe("assigned");
    tasks.complete(task.id, "carol");
    expect(tasks.get(task.id)?.status).toBe("completed");
  });

  it("records review history decisions", () => {
    const history = createReviewHistory({ events: createEventBus() });
    history.record({
      sessionId: "s1",
      decision: "session_opened",
      actorId: "alice",
    });
    history.record({
      sessionId: "s1",
      approvalId: "a1",
      decision: "approved",
      actorId: "bob",
    });
    expect(history.listForSession("s1")).toHaveLength(2);
    expect(history.list({ decision: "approved" })).toHaveLength(1);
  });
});
