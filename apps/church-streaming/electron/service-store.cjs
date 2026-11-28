const fs = require("node:fs");
const path = require("node:path");
const { randomBytes } = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const ACTIONS = new Set(["switch-scene", "start-recording", "stop-recording", "start-stream", "stop-stream"]);
const STATUSES = new Set(["completed", "skipped", "failed"]);
const CLAIM_STATUSES = new Set(["succeeded", "skipped", "failed", "needs-review"]);

function validateSchedule(item) {
  if (!item || typeof item !== "object") throw new Error("Schedule must be an object.");
  if (typeof item.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)) throw new Error("Invalid schedule ID.");
  if (typeof item.title !== "string" || !item.title.trim() || item.title.length > 160) throw new Error("Schedule title is required and must be under 160 characters.");
  if (typeof item.runAt !== "string" || !Number.isFinite(Date.parse(item.runAt))) throw new Error("Invalid schedule date.");
  if (typeof item.enabled !== "boolean") throw new Error("Schedule enabled state must be boolean.");
  if (!item.action || !ACTIONS.has(item.action.type)) throw new Error("Unsupported automation action.");
  if (item.action.type === "switch-scene" && (typeof item.action.sceneName !== "string" || !item.action.sceneName.trim() || item.action.sceneName.length > 160)) throw new Error("Invalid OBS scene name.");
  if (item.action.type === "start-stream" && item.requiresApproval !== true) throw new Error("Live start must require operator approval.");
  return item;
}

class ChurchServiceStore {
  constructor(databasePath) {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
    this.db = new DatabaseSync(databasePath);
    this.db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;");
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS scheduled_automations (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        run_at TEXT NOT NULL,
        action_json TEXT NOT NULL,
        enabled INTEGER NOT NULL CHECK (enabled IN (0,1)),
        requires_approval INTEGER NOT NULL CHECK (requires_approval IN (0,1)),
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_scheduled_automations_due
        ON scheduled_automations(enabled, run_at);
      CREATE TABLE IF NOT EXISTS automation_executions (
        id TEXT PRIMARY KEY,
        status TEXT NOT NULL CHECK (status IN ('completed','skipped','failed')),
        message TEXT NOT NULL,
        executed_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_automation_executions_time
        ON automation_executions(executed_at DESC);
      CREATE TABLE IF NOT EXISTS automation_claims (
        execution_id TEXT PRIMARY KEY,
        schedule_id TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL CHECK (status IN ('claimed','executing','succeeded','skipped','failed','needs-review')),
        claimed_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        message TEXT NOT NULL DEFAULT ''
      );
      CREATE INDEX IF NOT EXISTS idx_automation_claims_status ON automation_claims(status, updated_at DESC);
    `);
    this.db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(1, ?)").run(new Date().toISOString());
    this.db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(2, ?)").run(new Date().toISOString());
    const claimColumns = this.db.prepare("PRAGMA table_info(automation_claims)").all().map((column) => column.name);
    if (!claimColumns.includes("review_acknowledged_at")) {
      this.db.exec("ALTER TABLE automation_claims ADD COLUMN review_acknowledged_at TEXT");
    }
    this.db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(3, ?)").run(new Date().toISOString());
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS service_plans (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        items_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_service_plans_updated ON service_plans(updated_at DESC);
    `);
    this.db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(4, ?)").run(new Date().toISOString());
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS scheduler_control (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        paused INTEGER NOT NULL CHECK (paused IN (0,1)),
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS scheduler_control_audit (
        id TEXT PRIMARY KEY,
        paused INTEGER NOT NULL CHECK (paused IN (0,1)),
        changed_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_scheduler_control_audit_time
        ON scheduler_control_audit(changed_at DESC);
      INSERT OR IGNORE INTO scheduler_control(id, paused, updated_at)
        VALUES(1, 0, CURRENT_TIMESTAMP);
    `);
    this.db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(5, ?)").run(new Date().toISOString());
    this.recoverInterruptedClaims();
  }

  getSchedulerControl() {
    const row = this.db.prepare("SELECT paused, updated_at FROM scheduler_control WHERE id=1").get();
    return { paused: row?.paused === 1, updatedAt: row?.updated_at ?? null };
  }

  setSchedulerPaused(paused, updatedAt = new Date().toISOString()) {
    if (typeof paused !== "boolean") throw new Error("Scheduler pause state must be boolean.");
    const timestamp = new Date(updatedAt);
    if (!Number.isFinite(timestamp.getTime())) throw new Error("Invalid scheduler control timestamp.");
    const current = this.getSchedulerControl();
    if (current.paused !== paused) {
      this.db.exec("BEGIN IMMEDIATE");
      try {
        this.db.prepare("UPDATE scheduler_control SET paused=?, updated_at=? WHERE id=1")
          .run(paused ? 1 : 0, timestamp.toISOString());
        this.db.prepare("INSERT INTO scheduler_control_audit(id, paused, changed_at) VALUES(?,?,?)")
          .run("schedctl-" + randomBytes(12).toString("hex"), paused ? 1 : 0, timestamp.toISOString());
        this.db.exec("COMMIT");
      } catch (error) {
        this.db.exec("ROLLBACK");
        throw error;
      }
    }
    return this.getSchedulerControl();
  }

  listSchedulerControlAudit(limit = 50) {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("Invalid scheduler audit limit.");
    return this.db.prepare("SELECT id, paused, changed_at FROM scheduler_control_audit ORDER BY changed_at DESC LIMIT ?")
      .all(limit).map((row) => ({ id: row.id, paused: row.paused === 1, changedAt: row.changed_at }));
  }

  listServicePlans() {
    return this.db.prepare("SELECT id,title,category,description,items_json,updated_at FROM service_plans ORDER BY updated_at DESC")
      .all().map((row) => ({
        id: row.id, title: row.title, category: row.category, description: row.description,
        items: JSON.parse(row.items_json), updatedAt: row.updated_at,
      }));
  }

  saveServicePlan(raw) {
    if (!raw || typeof raw !== "object") throw new Error("Service plan must be an object.");
    if (typeof raw.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(raw.id)) throw new Error("Invalid service plan ID.");
    if (typeof raw.title !== "string" || !raw.title.trim() || raw.title.length > 120) throw new Error("Service plan title is required and must be under 120 characters.");
    if (typeof raw.category !== "string" || !["sunday-worship","prayer-meeting","youth-service","special-event","funeral","conference","custom"].includes(raw.category)) throw new Error("Invalid service plan category.");
    if (typeof raw.description !== "string" || raw.description.length > 1000) throw new Error("Invalid service plan description.");
    if (!Array.isArray(raw.items) || raw.items.length > 100) throw new Error("A service plan can contain up to 100 items.");
    let totalMinutes = 0;
    const seen = new Set();
    for (const item of raw.items) {
      if (!item || typeof item !== "object" || typeof item.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id) || seen.has(item.id)) throw new Error("Invalid or duplicate service item ID.");
      seen.add(item.id);
      if (typeof item.title !== "string" || !item.title.trim() || item.title.length > 160) throw new Error("Every service item needs a title under 160 characters.");
      if (!Number.isInteger(item.durationMinutes) || item.durationMinutes < 1 || item.durationMinutes > 600) throw new Error("Service item duration must be 1–600 minutes.");
      if (typeof item.owner !== "string" || item.owner.length > 120) throw new Error("Invalid service item owner.");
      if (!["welcome","worship","prayer","scripture","sermon","offering","announcement","media","transition","closing","custom"].includes(item.kind)) throw new Error("Invalid service cue type.");
      if (typeof item.sceneName !== "string" || item.sceneName.length > 160 || typeof item.notes !== "string" || item.notes.length > 1000) throw new Error("Invalid service item cue details.");
      totalMinutes += item.durationMinutes;
    }
    if (totalMinutes > 720) throw new Error("A service plan cannot exceed 12 hours.");
    const now = new Date().toISOString();
    this.db.prepare(`INSERT INTO service_plans(id,title,category,description,items_json,updated_at)
      VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,category=excluded.category,
      description=excluded.description,items_json=excluded.items_json,updated_at=excluded.updated_at`)
      .run(raw.id, raw.title.trim(), raw.category, raw.description, JSON.stringify(raw.items), now);
    return this.listServicePlans().find((plan) => plan.id === raw.id);
  }

  deleteServicePlan(id) {
    if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw new Error("Invalid service plan ID.");
    return Number(this.db.prepare("DELETE FROM service_plans WHERE id=?").run(id).changes) > 0;
  }

  listSchedules() {
    return this.db.prepare("SELECT id, title, run_at, action_json, enabled, requires_approval FROM scheduled_automations ORDER BY run_at ASC")
      .all().map((row) => ({
        id: row.id, title: row.title, runAt: row.run_at,
        action: JSON.parse(row.action_json), enabled: row.enabled === 1,
        requiresApproval: row.requires_approval === 1,
      }));
  }

  saveSchedule(raw) {
    const item = validateSchedule(raw);
    this.db.prepare(`INSERT INTO scheduled_automations(id,title,run_at,action_json,enabled,requires_approval,updated_at)
      VALUES(?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET title=excluded.title, run_at=excluded.run_at,
      action_json=excluded.action_json, enabled=excluded.enabled,
      requires_approval=excluded.requires_approval, updated_at=excluded.updated_at`)
      .run(item.id, item.title.trim(), new Date(item.runAt).toISOString(), JSON.stringify(item.action),
        item.enabled ? 1 : 0, item.requiresApproval ? 1 : 0, new Date().toISOString());
    return this.listSchedules().find((entry) => entry.id === item.id);
  }

  deleteSchedule(id) {
    if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw new Error("Invalid schedule ID.");
    return Number(this.db.prepare("DELETE FROM scheduled_automations WHERE id = ?").run(id).changes) > 0;
  }

  claimDueSchedules(nowIso = new Date().toISOString(), limit = 5) {
    if (typeof nowIso !== "string" || !Number.isFinite(Date.parse(nowIso))) throw new Error("Invalid scheduler timestamp.");
    if (!Number.isInteger(limit) || limit < 1 || limit > 25) throw new Error("Invalid scheduler claim limit.");
    const claims = [];
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const due = this.db.prepare(`SELECT s.id, s.title, s.run_at, s.action_json, s.requires_approval
        FROM scheduled_automations s
        WHERE s.enabled = 1 AND s.run_at <= ?
          AND NOT EXISTS (SELECT 1 FROM automation_claims c WHERE c.schedule_id = s.id)
        ORDER BY s.run_at ASC LIMIT ?`).all(new Date(nowIso).toISOString(), limit);
      const insert = this.db.prepare("INSERT INTO automation_claims(execution_id,schedule_id,status,claimed_at,updated_at) VALUES(?,?,'claimed',?,?)");
      for (const row of due) {
        const claimedAt = new Date(nowIso).toISOString();
        const executionId = `auto-${randomBytes(12).toString("hex")}`;
        insert.run(executionId, row.id, claimedAt, claimedAt);
        this.db.prepare("UPDATE scheduled_automations SET enabled=0, updated_at=? WHERE id=?")
          .run(claimedAt, row.id);
        claims.push({
          executionId, id: row.id, title: row.title, runAt: row.run_at,
          action: JSON.parse(row.action_json), requiresApproval: row.requires_approval === 1,
        });
      }
      this.db.exec("COMMIT");
      return claims;
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  markClaimExecuting(executionId, updatedAt = new Date().toISOString()) {
    if (typeof executionId !== "string" || !/^auto-[a-f0-9]{24}$/.test(executionId)) throw new Error("Invalid automation execution ID.");
    const result = this.db.prepare("UPDATE automation_claims SET status='executing', updated_at=? WHERE execution_id=? AND status='claimed'")
      .run(new Date(updatedAt).toISOString(), executionId);
    if (Number(result.changes) !== 1) throw new Error("Automation claim is no longer executable.");
    return true;
  }

  completeClaim(executionId, status, message, updatedAt = new Date().toISOString()) {
    if (typeof executionId !== "string" || !/^auto-[a-f0-9]{24}$/.test(executionId)) throw new Error("Invalid automation execution ID.");
    if (!CLAIM_STATUSES.has(status) || typeof message !== "string" || message.length > 1000) throw new Error("Invalid automation completion record.");
    const result = this.db.prepare("UPDATE automation_claims SET status=?, message=?, updated_at=? WHERE execution_id=? AND status IN ('claimed','executing')")
      .run(status, message, new Date(updatedAt).toISOString(), executionId);
    if (Number(result.changes) !== 1) throw new Error("Automation claim is already finalized or missing.");
    this.db.prepare("UPDATE scheduled_automations SET enabled=0, updated_at=? WHERE id=(SELECT schedule_id FROM automation_claims WHERE execution_id=?)")
      .run(new Date(updatedAt).toISOString(), executionId);
    return this.listAutomationClaims().find((entry) => entry.executionId === executionId);
  }

  recoverInterruptedClaims() {
    const now = new Date().toISOString();
    const result = this.db.prepare(`UPDATE automation_claims
      SET status='needs-review', message='App restarted while this action was in progress; verify OBS state before taking further action.', updated_at=?
      WHERE status IN ('claimed','executing')`).run(now);
    return Number(result.changes);
  }

  acknowledgeClaim(executionId, acknowledgedAt = new Date().toISOString()) {
    if (typeof executionId !== "string" || !/^auto-[a-f0-9]{24}$/.test(executionId)) throw new Error("Invalid automation execution ID.");
    const result = this.db.prepare("UPDATE automation_claims SET review_acknowledged_at=?, updated_at=? WHERE execution_id=? AND status='needs-review' AND review_acknowledged_at IS NULL")
      .run(new Date(acknowledgedAt).toISOString(), new Date(acknowledgedAt).toISOString(), executionId);
    if (Number(result.changes) !== 1) throw new Error("Review item is already acknowledged or is not awaiting review.");
    return this.listAutomationClaims().find((entry) => entry.executionId === executionId);
  }

  rescheduleClaim(executionId, newScheduleId, runAt, createdAt = new Date().toISOString()) {
    if (typeof executionId !== "string" || !/^auto-[a-f0-9]{24}$/.test(executionId)) throw new Error("Invalid automation execution ID.");
    if (typeof newScheduleId !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(newScheduleId)) throw new Error("Invalid replacement schedule ID.");
    if (typeof runAt !== "string" || !Number.isFinite(Date.parse(runAt))) throw new Error("Invalid replacement schedule time.");
    const normalizedRunAt = new Date(runAt).toISOString();
    if (Date.parse(normalizedRunAt) <= Date.parse(createdAt)) throw new Error("Choose a future time when rescheduling.");
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const claim = this.db.prepare(`SELECT c.schedule_id, c.status, c.review_acknowledged_at,
        s.title, s.action_json, s.requires_approval
        FROM automation_claims c JOIN scheduled_automations s ON s.id=c.schedule_id
        WHERE c.execution_id=?`).get(executionId);
      if (!claim || claim.status !== "needs-review" || claim.review_acknowledged_at !== null) {
        throw new Error("Only an unacknowledged needs-review item can be rescheduled.");
      }
      this.db.prepare(`INSERT INTO scheduled_automations(id,title,run_at,action_json,enabled,requires_approval,updated_at)
        VALUES(?,?,?,?,1,?,?)`).run(
          newScheduleId, claim.title, normalizedRunAt, claim.action_json, claim.requires_approval, new Date(createdAt).toISOString(),
        );
      this.db.prepare("UPDATE automation_claims SET review_acknowledged_at=?, updated_at=?, message=message || ' Follow-up schedule created; verify OBS before it runs.' WHERE execution_id=?")
        .run(new Date(createdAt).toISOString(), new Date(createdAt).toISOString(), executionId);
      this.db.exec("COMMIT");
      return this.listSchedules().find((entry) => entry.id === newScheduleId);
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  listAutomationClaims() {
    return this.db.prepare(`SELECT c.execution_id, c.schedule_id, c.status, c.claimed_at, c.updated_at, c.message,
      c.review_acknowledged_at, s.title, s.run_at, s.action_json
      FROM automation_claims c LEFT JOIN scheduled_automations s ON s.id=c.schedule_id
      ORDER BY c.updated_at DESC LIMIT 100`).all().map((row) => ({
        executionId: row.execution_id, scheduleId: row.schedule_id, title: row.title ?? row.schedule_id,
        status: row.status, claimedAt: row.claimed_at, updatedAt: row.updated_at, message: row.message,
        acknowledgedAt: row.review_acknowledged_at ?? null,
        originalRunAt: row.run_at ?? null,
        action: row.action_json ? JSON.parse(row.action_json) : null,
      }));
  }

  appendExecution(raw) {
    if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(raw.id)) throw new Error("Invalid execution ID.");
    if (!STATUSES.has(raw.status) || typeof raw.message !== "string" || raw.message.length > 1000) throw new Error("Invalid execution record.");
    const executedAt = typeof raw.executedAt === "string" && Number.isFinite(Date.parse(raw.executedAt)) ? new Date(raw.executedAt).toISOString() : new Date().toISOString();
    this.db.prepare("INSERT INTO automation_executions(id,status,message,executed_at) VALUES(?,?,?,?)")
      .run(raw.id + "-" + Date.now().toString(36), raw.status, raw.message, executedAt);
    this.db.exec("DELETE FROM automation_executions WHERE rowid IN (SELECT rowid FROM automation_executions ORDER BY executed_at DESC LIMIT -1 OFFSET 500)");
    return this.listExecutions();
  }

  listExecutions() {
    return this.db.prepare("SELECT id,status,message,executed_at FROM automation_executions ORDER BY executed_at DESC LIMIT 100")
      .all().map((row) => ({ id: row.id, status: row.status, message: row.message, executedAt: row.executed_at }));
  }

  close() { this.db.close(); }
}

module.exports = { ChurchServiceStore, validateSchedule };
