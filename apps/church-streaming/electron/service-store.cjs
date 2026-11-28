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
    this.recoverInterruptedClaims();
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
