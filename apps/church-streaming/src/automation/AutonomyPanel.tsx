import { useEffect, useRef, useState } from "react";
import {
  canExecuteAutomation,
  getDueAutomations,
  validateAutomation,
  type AutomationExecution,
  type AutomationRuntime,
  type ScheduledAutomation,
} from "./automation-engine";

type Props = {
  locale: "en" | "te";
  connected: boolean;
  streamActive: boolean;
  recordingActive: boolean;
  scenes: Array<{ sceneName: string }>;
  execute: (action: ScheduledAutomation["action"]) => Promise<void>;
};

const STORAGE_KEY = "arjun-church-streaming-schedules-v1";
const copy = {
  en: {
    title: "Autonomous service runner", hint: "Schedules run locally while this desktop app remains running in the tray.",
    arm: "Arm automation", disarm: "Disarm", name: "Task name", time: "Run at",
    action: "Action", scene: "OBS scene", add: "Add schedule", none: "No schedules yet.",
    switch: "Switch OBS scene", recordOn: "Start recording", recordOff: "Stop recording",
    liveOn: "Start live stream (approval required)", liveOff: "Stop live stream",
    armed: "Armed", safe: "Disarmed", log: "Execution log", delete: "Delete",
    pause: "Pause scheduler", resume: "Resume scheduler", paused: "Paused", schedulerHealth: "Scheduler health",
    controlAudit: "Scheduler control history", pauseEvent: "Paused", resumeEvent: "Resumed",
    lastTick: "Last check", nextDue: "Next due", tickResult: "Last result", pendingCount: "Pending schedules",
    approval: "A scheduled live start is due. Start streaming now?",
    approvalDenied: "Live start skipped: operator did not approve.",
    reviewTitle: "Operator review queue", acknowledge: "Acknowledge after checking OBS",
    reschedule: "Reschedule after checking OBS", acknowledged: "Acknowledged",
    confirmObserved: "First check OBS manually. Confirm the previous action did not happen, or that it is safe to schedule a new attempt.",
    enterTime: "Enter a new date/time (YYYY-MM-DDTHH:mm)", rescheduled: "A new schedule was created. Verify OBS again before its due time.",
  },
  te: {
    title: "ఆటోనమస్ సర్వీస్ రన్నర్", hint: "డెస్క్‌టాప్ యాప్ ట్రేలో నడుస్తున్నంత వరకు షెడ్యూల్స్ స్థానికంగా పనిచేస్తాయి.",
    arm: "ఆటోమేషన్ ప్రారంభించు", disarm: "ఆపు", name: "పని పేరు", time: "సమయం",
    action: "చర్య", scene: "OBS సీన్", add: "షెడ్యూల్ జోడించు", none: "షెడ్యూల్స్ లేవు.",
    switch: "OBS సీన్ మార్చు", recordOn: "రికార్డింగ్ ప్రారంభించు", recordOff: "రికార్డింగ్ ఆపు",
    liveOn: "లైవ్ ప్రారంభించు (అనుమతి తప్పనిసరి)", liveOff: "లైవ్ ఆపు",
    armed: "ఆటోమేషన్ ON", safe: "ఆఫ్", log: "పనుల చరిత్ర", delete: "తొలగించు",
    pause: "షెడ్యూలర్ పాజ్ చేయి", resume: "మళ్లీ ప్రారంభించు", paused: "పాజ్‌లో ఉంది", schedulerHealth: "షెడ్యూలర్ స్థితి",
    controlAudit: "షెడ్యూలర్ నియంత్రణ చరిత్ర", pauseEvent: "పాజ్ చేశారు", resumeEvent: "మళ్లీ ప్రారంభించారు",
    lastTick: "చివరి తనిఖీ", nextDue: "తదుపరి షెడ్యూల్", tickResult: "చివరి ఫలితం", pendingCount: "పెండింగ్ షెడ్యూల్స్",
    approval: "షెడ్యూల్ ప్రకారం లైవ్ ప్రారంభించాలా?", approvalDenied: "ఆపరేటర్ అనుమతి ఇవ్వలేదు; లైవ్ ప్రారంభించలేదు.",
    reviewTitle: "ఆపరేటర్ పరిశీలన", acknowledge: "OBS పరిశీలించిన తర్వాత అంగీకరించు",
    reschedule: "OBS పరిశీలించి మళ్లీ షెడ్యూల్ చేయి", acknowledged: "పరిశీలన పూర్తయింది",
    confirmObserved: "ముందుగా OBS‌ను మాన్యువల్‌గా పరిశీలించండి. మునుపటి చర్య జరగలేదని లేదా కొత్త షెడ్యూల్ సురక్షితమని నిర్ధారించండి.",
    enterTime: "కొత్త తేదీ/సమయం ఇవ్వండి (YYYY-MM-DDTHH:mm)", rescheduled: "కొత్త షెడ్యూల్ సృష్టించబడింది. సమయానికి ముందు OBS‌ను మళ్లీ పరిశీలించండి.",
  },
};

export function AutonomyPanel(props: Props) {
  const t = copy[props.locale];
  const [armed, setArmed] = useState(false);
  const [controlAudit, setControlAudit] = useState<Array<{ id: string; paused: boolean; changedAt: string }>>([]);
  const [schedulerStatus, setSchedulerStatus] = useState<{
    paused: boolean; pauseUpdatedAt: string | null; armed: boolean; connected: boolean;
    stopped: boolean; lastTickAt: string | null; lastTickResult: string;
    nextDueAt: string | null; enabledScheduleCount: number;
  } | null>(null);
  const [title, setTitle] = useState("");
  const [runAt, setRunAt] = useState("");
  const [action, setAction] = useState<ScheduledAutomation["action"]["type"]>("switch-scene");
  const [sceneName, setSceneName] = useState(props.scenes[0]?.sceneName ?? "");
  const [items, setItems] = useState<ScheduledAutomation[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) as ScheduledAutomation[] : [];
    } catch { return []; }
  });
  const [logs, setLogs] = useState<AutomationExecution[]>([]);
  const [claims, setClaims] = useState<Array<{
    executionId: string; scheduleId: string; title: string; status: string;
    claimedAt: string; updatedAt: string; message: string;
    acknowledgedAt: string | null; originalRunAt: string | null;
    action: ScheduledAutomation["action"] | null;
  }>>([]);
  const executed = useRef(new Set<string>());
  const busy = useRef(false);

  useEffect(() => {
    if (!window.churchOS) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (!window.churchOS) return;
    let active = true;
    const refreshStatus = () => window.churchOS && Promise.all([
      window.churchOS.getAutomationStatus(),
      window.churchOS.listAutomationControlAudit(),
    ]).then(([status, audit]) => {
      if (!active) return;
      setSchedulerStatus(status);
      setControlAudit(audit);
      setArmed(status.armed);
    }).catch(() => undefined);
    void refreshStatus();
    const statusTimer = window.setInterval(() => { void refreshStatus(); }, 2000);
    void Promise.all([window.churchOS.listSchedules(), window.churchOS.listExecutions(), window.churchOS.listAutomationClaims()])
      .then(([savedSchedules, savedExecutions, savedClaims]) => {
        if (!active) return;
        setItems(savedSchedules.filter((item) => item.enabled));
        setLogs(savedExecutions);
        setClaims(savedClaims);
      })
      .catch((error) => {
        if (active) setLogs([{ id: "database", status: "failed", message: error instanceof Error ? error.message : "Local database unavailable.", executedAt: new Date().toISOString() }]);
      });
    return () => { active = false; window.clearInterval(statusTimer); };
  }, []);

  function recordExecution(entry: AutomationExecution) {
    setLogs((current) => [entry, ...current].slice(0, 100));
    if (window.churchOS) void window.churchOS.appendExecution(entry).catch(() => undefined);
  }

  useEffect(() => {
    if (window.churchOS || !armed || !props.connected) return;
    const timer = window.setInterval(async () => {
      if (busy.current) return;
      const runtime: AutomationRuntime = {
        armed, isConnected: props.connected, streamActive: props.streamActive,
        recordingActive: props.recordingActive,
      };
      const due = getDueAutomations(items, runtime, executed.current);
      if (!due.length) return;
      busy.current = true;
      try {
        for (const item of due.slice(0, 1)) {
          executed.current.add(item.id);
          if (item.action.type === "start-stream") {
            const approved = window.confirm(t.approval);
            if (!approved) {
              recordExecution({ id: item.id, status: "skipped", message: t.approvalDenied, executedAt: new Date().toISOString() });
              consumeSchedule(item.id);
              continue;
            }
          }
          const check = canExecuteAutomation(item, runtime, item.action.type === "start-stream");
          if (!check.allowed) {
            recordExecution({ id: item.id, status: "skipped", message: check.reason ?? "Safety check blocked action.", executedAt: new Date().toISOString() });
            consumeSchedule(item.id);
            continue;
          }
          try {
            await props.execute(item.action);
            recordExecution({ id: item.id, status: "completed", message: item.title, executedAt: new Date().toISOString() });
            consumeSchedule(item.id);
          } catch (error) {
            recordExecution({ id: item.id, status: "failed", message: error instanceof Error ? error.message : "Action failed.", executedAt: new Date().toISOString() });
            consumeSchedule(item.id);
          }
        }
      } finally { busy.current = false; }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [armed, items, props.connected, props.streamActive, props.recordingActive, props.execute, t.approval, t.approvalDenied]);

  useEffect(() => {
    if (!window.churchOS) return;
    return window.churchOS.onAutomationExecute(async (payload) => {
      const runtime: AutomationRuntime = {
        armed: true,
        isConnected: props.connected,
        streamActive: props.streamActive,
        recordingActive: props.recordingActive,
      };
      if (payload.action.type === "start-stream" && payload.requiresApproval) {
        const approved = window.confirm(t.approval);
        if (!approved) {
          window.churchOS?.reportAutomationResult({
            executionId: payload.executionId, status: "skipped", message: t.approvalDenied,
          });
          recordExecution({ id: payload.scheduleId, status: "skipped", message: t.approvalDenied, executedAt: new Date().toISOString() });
          consumeSchedule(payload.scheduleId);
          return;
        }
      }
      const scheduled: ScheduledAutomation = {
        id: payload.scheduleId, title: payload.title, runAt: new Date().toISOString(),
        action: payload.action, enabled: true, requiresApproval: payload.requiresApproval,
      };
      const check = canExecuteAutomation(scheduled, runtime, payload.action.type === "start-stream" && payload.requiresApproval);
      if (!check.allowed) {
        const message = check.reason ?? "Safety check blocked this action.";
        window.churchOS?.reportAutomationResult({ executionId: payload.executionId, status: "skipped", message });
        recordExecution({ id: payload.scheduleId, status: "skipped", message, executedAt: new Date().toISOString() });
        consumeSchedule(payload.scheduleId);
        return;
      }
      try {
        await props.execute(payload.action);
        window.churchOS?.reportAutomationResult({ executionId: payload.executionId, status: "succeeded", message: payload.title });
        recordExecution({ id: payload.scheduleId, status: "completed", message: payload.title, executedAt: new Date().toISOString() });
        consumeSchedule(payload.scheduleId);
      } catch (error) {
        const message = error instanceof Error ? error.message : "OBS action outcome is uncertain.";
        window.churchOS?.reportAutomationResult({ executionId: payload.executionId, status: "needs-review", message });
        recordExecution({ id: payload.scheduleId, status: "failed", message, executedAt: new Date().toISOString() });
        consumeSchedule(payload.scheduleId);
      }
      try {
        const latestClaims = await window.churchOS?.listAutomationClaims();
        if (latestClaims) setClaims(latestClaims);
      } catch { /* The durable claim remains in SQLite; refresh on next launch. */ }
    });
  }, [props.connected, props.streamActive, props.recordingActive, props.execute, t.approval, t.approvalDenied]);

  useEffect(() => {
    if (!props.connected && armed) {
      setArmed(false);
      if (window.churchOS) void window.churchOS.setAutomationArmed(false).catch(() => undefined);
    }
  }, [props.connected, armed]);

  async function togglePaused() {
    if (!window.churchOS || !schedulerStatus) return;
    try {
      const next = await window.churchOS.setAutomationPaused(!schedulerStatus.paused);
      setSchedulerStatus(next);
      setArmed(next.armed);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Could not change scheduler pause state.");
    }
  }

  async function toggleArmed() {
    const next = !armed;
    if (window.churchOS) {
      try {
        const accepted = await window.churchOS.setAutomationArmed(next);
        setArmed(accepted);
        if (next && !accepted) window.alert("Connect OBS before arming automation.");
      } catch (error) {
        window.alert(error instanceof Error ? error.message : "Could not change automation state.");
      }
      return;
    }
    setArmed(next);
  }

  function consumeSchedule(id: string) {
    setItems((current) => current.filter((entry) => entry.id !== id));
    // Desktop claims remain in SQLite for crash recovery and operator review.
    if (!window.churchOS) executed.current.add(id);
  }

  async function addSchedule() {
    const selectedAction: ScheduledAutomation["action"] =
      action === "switch-scene" ? { type: action, sceneName } : { type: action };
    const item: ScheduledAutomation = {
      id: crypto.randomUUID(), title: title.trim(), runAt: new Date(runAt).toISOString(),
      action: selectedAction, enabled: true, requiresApproval: action === "start-stream",
    };
    const error = validateAutomation(item);
    if (error) { window.alert(error); return; }
    try {
      if (window.churchOS) await window.churchOS.saveSchedule(item);
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : "Could not save schedule to local database.");
      return;
    }
    setItems((current) => [...current, item].sort((a, b) => Date.parse(a.runAt) - Date.parse(b.runAt)));
    setTitle(""); setRunAt("");
  }

  const actionOptions: Array<[ScheduledAutomation["action"]["type"], string]> = [
    ["switch-scene", t.switch], ["start-recording", t.recordOn], ["stop-recording", t.recordOff],
    ["start-stream", t.liveOn], ["stop-stream", t.liveOff],
  ];

  return <section className="workspace" aria-label={t.title}>
    <div className="section-head"><div><p className="eyebrow">LOCAL AUTOMATION · GUARDED EXECUTION</p><h2>{t.title}</h2></div>
      <span className={schedulerStatus?.paused ? "tool-state" : armed ? "connected-pill" : "tool-state"}>{schedulerStatus?.paused ? t.paused : armed ? t.armed : t.safe}</span>
    </div>
    <p className="security-note">{t.hint} {props.connected ? "OBS connected." : "Connect OBS before arming."}</p>
    <div className="control-grid">
      <button className={armed ? "danger-button" : "primary-button"} disabled={!props.connected || schedulerStatus?.paused === true} onClick={() => void toggleArmed()}>{armed ? t.disarm : t.arm}</button>
      {window.churchOS && <button className="secondary-button" disabled={!schedulerStatus} onClick={() => void togglePaused()}>{schedulerStatus?.paused ? t.resume : t.pause}</button>}
    </div>
    {window.churchOS && <section className="tool-grid" aria-label={t.schedulerHealth}>
      <article><strong>{t.schedulerHealth}</strong><p>{schedulerStatus?.paused ? t.paused : schedulerStatus?.armed ? t.armed : t.safe}</p></article>
      <article><strong>{t.lastTick}</strong><p>{schedulerStatus?.lastTickAt ? new Date(schedulerStatus.lastTickAt).toLocaleString() : "—"}</p></article>
      <article><strong>{t.nextDue}</strong><p>{schedulerStatus?.nextDueAt ? new Date(schedulerStatus.nextDueAt).toLocaleString() : "—"}</p></article>
      <article><strong>{t.tickResult}</strong><p>{schedulerStatus?.lastTickResult ?? "—"}</p></article>
      <article><strong>{t.pendingCount}</strong><p>{schedulerStatus?.enabledScheduleCount ?? items.length}</p></article>
    </section>}
    {window.churchOS && controlAudit.length > 0 && <section className="review-queue" aria-label={t.controlAudit}>
      <h3>{t.controlAudit}</h3>
      {controlAudit.slice(0, 5).map((entry) => <p className="security-note" key={entry.id}>
        {entry.paused ? t.pauseEvent : t.resumeEvent} · {new Date(entry.changedAt).toLocaleString()}
      </p>)}
    </section>}
    <div className="connect-grid">
      <label>{t.name}<input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
      <label>{t.time}<input type="datetime-local" value={runAt} onChange={(event) => setRunAt(event.target.value)} /></label>
      <label>{t.action}<select value={action} onChange={(event) => setAction(event.target.value as typeof action)}>{actionOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      {action === "switch-scene" && <label>{t.scene}<select value={sceneName} onChange={(event) => setSceneName(event.target.value)}>{props.scenes.map((scene) => <option key={scene.sceneName} value={scene.sceneName}>{scene.sceneName}</option>)}</select></label>}
      <button className="secondary-button" disabled={!title.trim() || !runAt || (action === "switch-scene" && !sceneName)} onClick={addSchedule}>{t.add}</button>
    </div>
    <div className="tool-grid">{items.map((item) => <article key={item.id}><strong>{item.title}</strong><p>{new Date(item.runAt).toLocaleString()}</p><span className="tool-state">{actionOptions.find(([value]) => value === item.action.type)?.[1]}</span><button className="text-button" onClick={() => { setItems((current) => current.filter((entry) => entry.id !== item.id)); if (window.churchOS) void window.churchOS.deleteSchedule(item.id).catch(() => undefined); executed.current.delete(item.id); }}>{t.delete}</button></article>)}</div>
    {!items.length && <p className="security-note">{t.none}</p>}
    {claims.some((claim) => claim.status === "needs-review") && <section className="review-queue" aria-label={t.reviewTitle}>
      <h3>{t.reviewTitle}</h3>
      {claims.filter((claim) => claim.status === "needs-review").map((claim) => <article className="review-item" key={claim.executionId}>
        <div className="review-item-head"><strong>{claim.title}</strong><span className="tool-state">{claim.acknowledgedAt ? t.acknowledged : "NEEDS REVIEW"}</span></div>
        <p>{claim.message}</p>
        <p className="review-meta">Execution: {claim.executionId} · Due: {claim.originalRunAt ? new Date(claim.originalRunAt).toLocaleString() : "Unknown"}</p>
        {!claim.acknowledgedAt && <div className="review-actions">
          <button className="secondary-button" onClick={() => void (async () => {
            if (!window.confirm(t.confirmObserved)) return;
            try {
              await window.churchOS?.acknowledgeAutomationClaim(claim.executionId);
              const latest = await window.churchOS?.listAutomationClaims();
              if (latest) setClaims(latest);
            } catch (error) { window.alert(error instanceof Error ? error.message : "Could not acknowledge review item."); }
          })()}>{t.acknowledge}</button>
          <button className="primary-button" onClick={() => void (async () => {
            if (!window.confirm(t.confirmObserved)) return;
            const entered = window.prompt(t.enterTime);
            if (!entered) return;
            const parsed = new Date(entered);
            if (!Number.isFinite(parsed.getTime()) || parsed.getTime() <= Date.now()) {
              window.alert("Choose a valid future date and time.");
              return;
            }
            try {
              const next = await window.churchOS?.rescheduleAutomationClaim(claim.executionId, crypto.randomUUID(), parsed.toISOString());
              if (next) setItems((current) => [...current.filter((item) => item.id !== next.id), next].sort((a, b) => Date.parse(a.runAt) - Date.parse(b.runAt)));
              const latest = await window.churchOS?.listAutomationClaims();
              if (latest) setClaims(latest);
              window.alert(t.rescheduled);
            } catch (error) { window.alert(error instanceof Error ? error.message : "Could not safely reschedule this action."); }
          })()}>{t.reschedule}</button>
        </div>}
      </article>)}
    </section>}
    <h3>{t.log}</h3>
    {logs.map((log, index) => <p className="security-note" key={log.id + index}>{log.status.toUpperCase()} · {new Date(log.executedAt).toLocaleTimeString()} · {log.message}</p>)}
    <p className="security-note">Safety: automation never runs while disarmed or disconnected. Live start always asks for operator approval. {window.churchOS ? "Schedules and execution history are stored in the local SQLite database on this device." : "Browser preview uses local browser storage; packaged desktop uses its local SQLite database."} The desktop main-process scheduler stops when you explicitly quit the app; no cloud scheduler or post-quit service is implied.</p>
  </section>;
}
