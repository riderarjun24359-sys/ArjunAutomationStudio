const DEFAULT_INTERVAL_MS = 1000;
const DEFAULT_EXECUTION_TIMEOUT_MS = 30_000;
const FINAL_STATUSES = new Set(["succeeded", "skipped", "failed", "needs-review"]);

class BackgroundAutomationScheduler {
  constructor({
    store,
    dispatch,
    now = () => new Date(),
    setIntervalFn = setInterval,
    clearIntervalFn = clearInterval,
    setTimeoutFn = setTimeout,
    clearTimeoutFn = clearTimeout,
    intervalMs = DEFAULT_INTERVAL_MS,
    executionTimeoutMs = DEFAULT_EXECUTION_TIMEOUT_MS,
    onError = () => undefined,
  }) {
    if (!store || typeof store.claimDueSchedules !== "function"
      || typeof store.markClaimExecuting !== "function"
      || typeof store.completeClaim !== "function") {
      throw new Error("Background scheduler requires a crash-safe automation store.");
    }
    if (typeof dispatch !== "function") throw new Error("Background scheduler requires an execution dispatcher.");
    this.store = store;
    this.dispatch = dispatch;
    this.now = now;
    this.setIntervalFn = setIntervalFn;
    this.clearIntervalFn = clearIntervalFn;
    this.setTimeoutFn = setTimeoutFn;
    this.clearTimeoutFn = clearTimeoutFn;
    this.intervalMs = intervalMs;
    this.executionTimeoutMs = executionTimeoutMs;
    this.onError = onError;
    this.timer = undefined;
    this.armed = false;
    this.runtime = { connected: false, streamActive: false, recordingActive: false };
    this.ticking = false;
    this.stopped = true;
    this.lastTickAt = null;
    this.lastTickResult = "not-started";
    this.pauseState = typeof this.store.getSchedulerControl === "function"
      ? this.store.getSchedulerControl() : { paused: false, updatedAt: null };
  }

  start() {
    if (this.timer) return;
    this.stopped = false;
    this.timer = this.setIntervalFn(() => { void this.tick(); }, this.intervalMs);
    if (this.timer && typeof this.timer.unref === "function") this.timer.unref();
  }

  stop() {
    this.stopped = true;
    this.armed = false;
    if (this.timer) this.clearIntervalFn(this.timer);
    this.timer = undefined;
  }

  setArmed(value) {
    this.armed = value === true && this.runtime.connected === true && !this.stopped && !this.pauseState.paused;
    return this.armed;
  }

  setPaused(paused) {
    if (typeof paused !== "boolean") throw new Error("Scheduler pause state must be boolean.");
    this.pauseState = typeof this.store.setSchedulerPaused === "function"
      ? this.store.setSchedulerPaused(paused, this.now().toISOString())
      : { paused, updatedAt: this.now().toISOString() };
    return this.getStatus();
  }

  getStatus() {
    const schedules = typeof this.store.listSchedules === "function" ? this.store.listSchedules() : [];
    const next = schedules
      .filter((item) => item.enabled === true && Number.isFinite(Date.parse(item.runAt)))
      .sort((a, b) => Date.parse(a.runAt) - Date.parse(b.runAt))[0];
    return {
      paused: this.pauseState.paused === true,
      pauseUpdatedAt: this.pauseState.updatedAt ?? null,
      armed: this.armed,
      connected: this.runtime.connected,
      stopped: this.stopped,
      lastTickAt: this.lastTickAt,
      lastTickResult: this.lastTickResult,
      nextDueAt: next?.runAt ?? null,
      enabledScheduleCount: schedules.filter((item) => item.enabled === true).length,
    };
  }

  updateRuntime(runtime) {
    this.runtime = {
      connected: runtime?.connected === true,
      streamActive: runtime?.streamActive === true,
      recordingActive: runtime?.recordingActive === true,
    };
    if (!this.runtime.connected) this.armed = false;
    if (this.armed) void this.tick();
    return { ...this.runtime, armed: this.armed };
  }

  async tick() {
    if (this.stopped || this.pauseState.paused || !this.armed || !this.runtime.connected || this.ticking) return [];
    this.lastTickAt = this.now().toISOString();
    this.lastTickResult = "checking";
    this.ticking = true;
    const outcomes = [];
    try {
      const claims = this.store.claimDueSchedules(this.now().toISOString(), 1);
      for (const claim of claims) {
        if (this.stopped || !this.armed || !this.runtime.connected) break;
        outcomes.push(await this.executeClaim(claim));
      }
    } catch (error) {
      this.onError(error);
    } finally {
      this.ticking = false;
    }
    this.lastTickResult = outcomes.length
      ? outcomes.map((item) => item.status).join(",")
      : "no-due-schedules";
    return outcomes;
  }

  async executeClaim(claim) {
    const startedAt = this.now().toISOString();
    try {
      this.store.markClaimExecuting(claim.executionId, startedAt);
      const result = await this.withTimeout(Promise.resolve().then(() => this.dispatch(claim)), claim);
      const status = result?.status;
      if (!FINAL_STATUSES.has(status)) throw new Error("Execution dispatcher returned an invalid terminal status.");
      this.store.completeClaim(claim.executionId, status, String(result.message ?? "").slice(0, 1000), this.now().toISOString());
      return { executionId: claim.executionId, status };
    } catch (error) {
      // An interrupted OBS request may have reached OBS before its response was lost.
      // Never retry it automatically: surface it for operator reconciliation.
      const message = error instanceof Error ? error.message : "Automation outcome is uncertain.";
      try {
        this.store.completeClaim(claim.executionId, "needs-review", message.slice(0, 1000), this.now().toISOString());
      } catch (storeError) {
        this.onError(storeError);
      }
      this.onError(error);
      return { executionId: claim.executionId, status: "needs-review" };
    }
  }

  withTimeout(promise, claim) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timeout = this.setTimeoutFn(() => {
        if (settled) return;
        settled = true;
        reject(new Error(`Automation ${claim.executionId} timed out; outcome requires operator review.`));
      }, this.executionTimeoutMs);
      Promise.resolve(promise).then((value) => {
        if (settled) return;
        settled = true;
        this.clearTimeoutFn(timeout);
        resolve(value);
      }, (error) => {
        if (settled) return;
        settled = true;
        this.clearTimeoutFn(timeout);
        reject(error);
      });
    });
  }
}

module.exports = { BackgroundAutomationScheduler };
