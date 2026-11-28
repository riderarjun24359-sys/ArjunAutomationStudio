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
    approval: "A scheduled live start is due. Start streaming now?",
    approvalDenied: "Live start skipped: operator did not approve.",
  },
  te: {
    title: "ఆటోనమస్ సర్వీస్ రన్నర్", hint: "డెస్క్‌టాప్ యాప్ ట్రేలో నడుస్తున్నంత వరకు షెడ్యూల్స్ స్థానికంగా పనిచేస్తాయి.",
    arm: "ఆటోమేషన్ ప్రారంభించు", disarm: "ఆపు", name: "పని పేరు", time: "సమయం",
    action: "చర్య", scene: "OBS సీన్", add: "షెడ్యూల్ జోడించు", none: "షెడ్యూల్స్ లేవు.",
    switch: "OBS సీన్ మార్చు", recordOn: "రికార్డింగ్ ప్రారంభించు", recordOff: "రికార్డింగ్ ఆపు",
    liveOn: "లైవ్ ప్రారంభించు (అనుమతి తప్పనిసరి)", liveOff: "లైవ్ ఆపు",
    armed: "ఆటోమేషన్ ON", safe: "ఆఫ్", log: "పనుల చరిత్ర", delete: "తొలగించు",
    approval: "షెడ్యూల్ ప్రకారం లైవ్ ప్రారంభించాలా?", approvalDenied: "ఆపరేటర్ అనుమతి ఇవ్వలేదు; లైవ్ ప్రారంభించలేదు.",
  },
};

export function AutonomyPanel(props: Props) {
  const t = copy[props.locale];
  const [armed, setArmed] = useState(false);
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
  const [claims, setClaims] = useState<Array<{ executionId: string; scheduleId: string; title: string; status: string; claimedAt: string; updatedAt: string; message: string }>>([]);
  const executed = useRef(new Set<string>());
  const busy = useRef(false);

  useEffect(() => {
    if (!window.churchOS) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (!window.churchOS) return;
    let active = true;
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
    return () => { active = false; };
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
      <span className={armed ? "connected-pill" : "tool-state"}>{armed ? t.armed : t.safe}</span>
    </div>
    <p className="security-note">{t.hint} {props.connected ? "OBS connected." : "Connect OBS before arming."}</p>
    <div className="control-grid">
      <button className={armed ? "danger-button" : "primary-button"} disabled={!props.connected} onClick={() => void toggleArmed()}>{armed ? t.disarm : t.arm}</button>
    </div>
    <div className="connect-grid">
      <label>{t.name}<input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
      <label>{t.time}<input type="datetime-local" value={runAt} onChange={(event) => setRunAt(event.target.value)} /></label>
      <label>{t.action}<select value={action} onChange={(event) => setAction(event.target.value as typeof action)}>{actionOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      {action === "switch-scene" && <label>{t.scene}<select value={sceneName} onChange={(event) => setSceneName(event.target.value)}>{props.scenes.map((scene) => <option key={scene.sceneName} value={scene.sceneName}>{scene.sceneName}</option>)}</select></label>}
      <button className="secondary-button" disabled={!title.trim() || !runAt || (action === "switch-scene" && !sceneName)} onClick={addSchedule}>{t.add}</button>
    </div>
    <div className="tool-grid">{items.map((item) => <article key={item.id}><strong>{item.title}</strong><p>{new Date(item.runAt).toLocaleString()}</p><span className="tool-state">{actionOptions.find(([value]) => value === item.action.type)?.[1]}</span><button className="text-button" onClick={() => { setItems((current) => current.filter((entry) => entry.id !== item.id)); if (window.churchOS) void window.churchOS.deleteSchedule(item.id).catch(() => undefined); executed.current.delete(item.id); }}>{t.delete}</button></article>)}</div>
    {!items.length && <p className="security-note">{t.none}</p>}
    {claims.some((claim) => claim.status === "needs-review") && <>
      <h3>Needs operator review</h3>
      {claims.filter((claim) => claim.status === "needs-review").map((claim) => <p className="security-note" key={claim.executionId}>REVIEW · {claim.title} · {claim.message}</p>)}
    </>}
    <h3>{t.log}</h3>
    {logs.map((log, index) => <p className="security-note" key={log.id + index}>{log.status.toUpperCase()} · {new Date(log.executedAt).toLocaleTimeString()} · {log.message}</p>)}
    <p className="security-note">Safety: automation never runs while disarmed or disconnected. Live start always asks for operator approval. {window.churchOS ? "Schedules and execution history are stored in the local SQLite database on this device." : "Browser preview uses local browser storage; packaged desktop uses its local SQLite database."} The desktop main-process scheduler stops when you explicitly quit the app; no cloud scheduler or post-quit service is implied.</p>
  </section>;
}
