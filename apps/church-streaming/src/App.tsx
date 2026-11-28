import { useCallback, useEffect, useMemo, useState } from "react";
import { ObsWebSocketClient, type ObsScene, type ObsStreamStatus, type ObsRecordingStatus } from "./integrations/obs/obs-websocket";
import { messages, type Locale } from "./i18n";
import { OpenLpPanel } from "./integrations/openlp/OpenLpPanel";
import { AutonomyPanel } from "./automation/AutonomyPanel";
import { ServicePlanner } from "./service-planner/ServicePlanner";
import { MediaLibraryPanel } from "./media-library/MediaLibraryPanel";
import { analyzeObsStats, estimateAverageBitrateKbps, type ObsStatsSnapshot, type StreamHealthReport } from "./monitoring/stream-health";
import { DiagnosticsPanel } from "./monitoring/DiagnosticsPanel";
import { audioPeakStatus, parseObsAudioPeaks, type ObsAudioPeak } from "./monitoring/audio-monitor";
import { analyzeStreamWatchdog } from "./monitoring/stream-watchdog";
import { evaluatePreLiveReadiness } from "./monitoring/pre-live-readiness";

const checklistItems = {
  en: ["Camera framing and focus checked", "Mixer audio tested (no clipping or hum)", "Worship slides / sermon visuals ready", "Internet upload speed checked", "OBS scenes and stream destination checked", "Private or unlisted test playback verified"],
  te: ["కెమెరా ఫ్రేమింగ్, ఫోకస్ చెక్ చేయాలి", "మిక్సర్ ఆడియోలో శబ్దం / క్లిప్పింగ్ లేదని చూడాలి", "పాటలు, ప్రసంగ స్లైడ్స్ సిద్ధం చేయాలి", "ఇంటర్నెట్ అప్‌లోడ్ స్పీడ్ చెక్ చేయాలి", "OBS సీన్స్, స్ట్రీమ్ డెస్టినేషన్ చెక్ చేయాలి", "ప్రైవేట్ టెస్ట్ లైవ్ ప్లేబ్యాక్ చూడాలి"],
};

function youtubeEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (!["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"].includes(url.hostname)) return null;
    const id = url.hostname === "youtu.be" ? url.pathname.slice(1) : url.searchParams.get("v") ?? url.pathname.match(/\/(?:live|embed)\/([^/?]+)/)?.[1];
    return id && /^[a-zA-Z0-9_-]{6,}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

function facebookEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (!["facebook.com", "www.facebook.com", "m.facebook.com", "fb.watch"].includes(url.hostname)) return null;
    if (!url.pathname || url.pathname === "/") return null;
    const embed = new URL("https://www.facebook.com/plugins/video.php");
    embed.searchParams.set("href", url.href);
    embed.searchParams.set("show_text", "false");
    embed.searchParams.set("width", "1280");
    return embed.toString();
  } catch {
    return null;
  }
}
export function App() {
  const [locale, setLocale] = useState<Locale>("en");
  const t = messages[locale];
  const client = useMemo(() => new ObsWebSocketClient(), []);
  const [endpoint, setEndpoint] = useState("ws://127.0.0.1:4455");
  const [password, setPassword] = useState("");
  const [rememberPassword, setRememberPassword] = useState(false);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [scenes, setScenes] = useState<ObsScene[]>([]);
  const [selectedScene, setSelectedScene] = useState("");
  const [stream, setStream] = useState<ObsStreamStatus>({ outputActive: false });
  const [recording, setRecording] = useState<ObsRecordingStatus>({ outputActive: false });
  const [health, setHealth] = useState<StreamHealthReport>(() => analyzeObsStats(null));
  const [audioPeaks, setAudioPeaks] = useState<ObsAudioPeak[]>([]);
  const [openlpReadiness, setOpenlpReadiness] = useState({ connected: false, serviceItemCount: 0 });
  const [diskReadiness, setDiskReadiness] = useState({ available: false, freeBytes: null as number | null });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [playerPlatform, setPlayerPlatform] = useState<"youtube" | "facebook">("youtube");
  const [playerInput, setPlayerInput] = useState("");
  const [playerUrl, setPlayerUrl] = useState("");
  const [checked, setChecked] = useState<boolean[]>(checklistItems[locale].map(() => false));
  const completed = checked.filter(Boolean).length;
  const onOpenLpReadinessChange = useCallback((status: { connected: boolean; serviceItemCount: number }) => setOpenlpReadiness(status), []);
  const onStorageReadiness = useCallback((storage: { available: boolean; freeBytes: number | null }) => setDiskReadiness(storage), []);
  const watchdog = analyzeStreamWatchdog(stream);
  const preflight = evaluatePreLiveReadiness({ obsConnected: connected, sceneCount: scenes.length, selectedScene, audioMeterCount: audioPeaks.length, streamReconnecting: Boolean(stream.outputReconnecting), openlpConnected: openlpReadiness.connected, openlpServiceItemCount: openlpReadiness.serviceItemCount, diskAvailable: diskReadiness.available, diskFreeBytes: diskReadiness.freeBytes });

  useEffect(() => {
    return () => client.disconnect();
  }, [client]);

  useEffect(() => {
    let active = true;
    if (window.churchOS) {
      void window.churchOS.getSecret("obs.password").then((saved) => {
        if (active && saved) { setPassword(saved); setRememberPassword(true); }
      }).catch(() => undefined);
    }
    return () => { active = false; };
  }, []);

  useEffect(() => {
    return client.onConnectionState((state, connectionError) => {
      setConnected(state === "connected");
      setConnecting(state === "connecting");
      if (state === "error") {
        setStream({ outputActive: false });
        setRecording({ outputActive: false });
        setScenes([]);
        setAudioPeaks([]);
        setError(connectionError ?? "OBS connection lost.");
      } else if (state === "disconnected") {
        setStream({ outputActive: false });
        setRecording({ outputActive: false });
        setScenes([]);
        setAudioPeaks([]);
      }
    });
  }, [client]);

  useEffect(() => {
    return client.onEvent((message) => {
      if (message.d.eventType === "StreamStateChanged") {
        const data = message.d.eventData as Partial<ObsStreamStatus> | undefined;
        if (typeof data?.outputActive === "boolean") setStream((current) => ({ ...current, ...data }));
      }
      if (message.d.eventType === "RecordStateChanged") {
        const data = message.d.eventData as { outputActive?: boolean; outputPaused?: boolean } | undefined;
        if (typeof data?.outputActive === "boolean") setRecording((current) => ({ ...current, outputActive: data.outputActive!, outputPaused: data.outputPaused }));
      }
      if (message.d.eventType === "InputVolumeMeters") {
        setAudioPeaks(parseObsAudioPeaks(message.d.eventData));
      }
      if (message.d.eventType === "CurrentProgramSceneChanged") {
        const data = message.d.eventData as { sceneName?: string } | undefined;
        if (data?.sceneName) setSelectedScene(data.sceneName);
      }
    });
  }, [client]);

  useEffect(() => {
    if (!window.churchOS) return;
    void window.churchOS.updateAutomationRuntime({
      connected,
      streamActive: stream.outputActive,
      recordingActive: recording.outputActive,
    }).catch((runtimeError) => {
      setError(runtimeError instanceof Error ? runtimeError.message : "Automation runtime state could not be updated.");
    });
  }, [connected, stream.outputActive, recording.outputActive]);

  useEffect(() => {
    if (!connected) { setHealth(analyzeObsStats(null)); return; }
    let active = true;
    const sample = async () => {
      try {
        const [stats, streamStatus] = await Promise.all([
          client.request<ObsStatsSnapshot>("GetStats"),
          client.request<ObsStreamStatus>("GetStreamStatus"),
        ]);
        if (active) {
          setHealth(analyzeObsStats(stats));
          setStream(streamStatus);
        }
      } catch {
        if (active) setHealth(analyzeObsStats(null));
      }
    };
    void sample();
    const timer = window.setInterval(() => { void sample(); }, 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, [client, connected]);

  async function refreshStatus() {
    const [sceneData, streamData, recordData] = await Promise.all([
      client.request<{ scenes: ObsScene[]; currentProgramSceneName: string }>("GetSceneList"),
      client.request<ObsStreamStatus>("GetStreamStatus"),
      client.request<ObsRecordingStatus>("GetRecordStatus"),
    ]);
    setScenes(sceneData.scenes ?? []);
    setSelectedScene(sceneData.currentProgramSceneName ?? "");
    setStream(streamData);
    setRecording(recordData);
  }

  async function connect() {
    setError("");
    setConnecting(true);
    try {
      await client.connect(endpoint.trim(), password);
      setConnected(true);
      await refreshStatus();
      if (window.churchOS) {
        try {
          if (rememberPassword) await window.churchOS.saveSecret("obs.password", password);
          else await window.churchOS.deleteSecret("obs.password");
        } catch (vaultError) {
          setError(locale === "te" ? "OBS కనెక్ట్ అయింది; పాస్‌వర్డ్‌ను OS సురక్షిత నిల్వలో సేవ్ చేయలేకపోయాం." : `OBS connected, but the password could not be saved in OS secure storage: ${vaultError instanceof Error ? vaultError.message : "secure storage unavailable"}`);
        }
      }
      setPassword("");
    } catch (cause) {
      client.disconnect();
      setConnected(false);
      setError(cause instanceof Error ? cause.message : "OBS connection failed.");
    } finally {
      setConnecting(false);
    }
  }

  function disconnect() {
    client.disconnect();
    setConnected(false);
    setScenes([]);
    setStream({ outputActive: false });
    setRecording({ outputActive: false });
  }

  async function runObsAction(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
      await refreshStatus();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "OBS action failed.");
    } finally {
      setBusy(false);
    }
  }

  const executeAutomation = useCallback(async (action: import("./automation/automation-engine").ServiceAutomationAction) => {
    if (action.type === "switch-scene") await client.request("SetCurrentProgramScene", { sceneName: action.sceneName });
    else if (action.type === "start-recording") await client.request("StartRecord");
    else if (action.type === "stop-recording") await client.request("StopRecord");
    else if (action.type === "start-stream") await client.request("StartStream");
    else if (action.type === "stop-stream") await client.request("StopStream");
    await refreshStatus();
  }, [client]);

  async function switchScene() {
    if (!selectedScene) return;
    await runObsAction(() => client.request("SetCurrentProgramScene", { sceneName: selectedScene }));
  }

  async function toggleRecording() {
    if (recording.outputActive) {
      if (!window.confirm(locale === "te" ? "రికార్డింగ్ ఆపాలా?" : "Stop the active recording now?")) return;
      await runObsAction(() => client.request("StopRecord"));
    } else {
      await runObsAction(() => client.request("StartRecord"));
    }
  }

  async function toggleStream() {
    if (stream.outputActive) {
      if (!window.confirm(t.confirmStop)) return;
      await runObsAction(() => client.request("StopStream"));
    } else {
      await runObsAction(() => client.request("StartStream"));
    }
  }

  function showPlayer() {
    const embed = playerPlatform === "youtube" ? youtubeEmbedUrl(playerInput.trim()) : facebookEmbedUrl(playerInput.trim());
    if (!embed) {
      setError(locale === "te" ? "ఎంచుకున్న ప్లాట్‌ఫారమ్‌కు సరైన పబ్లిక్ Live/Video URL ఇవ్వండి." : `Enter a valid public ${playerPlatform === "youtube" ? "YouTube" : "Facebook"} Live/video URL.`);
      return;
    }
    setError("");
    setPlayerUrl(embed);
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Arjun Church Streaming OS home">
          <span className="brand-mark">A</span>
          <span><strong>Arjun</strong><small>CHURCH STREAMING OS</small></span>
        </a>
        <div className="top-actions">
          <div className="language-switch" aria-label="Language">
            <button className={locale === "en" ? "active" : ""} onClick={() => { setLocale("en"); }}>EN</button>
            <button className={locale === "te" ? "active" : ""} onClick={() => { setLocale("te"); }}>తెలుగు</button>
          </div>
          <span className="environment">LOCAL OPERATOR CONSOLE</span>
        </div>
      </header>

      <section className="intro">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.titleA}<br /><em>{t.titleB}</em></h1>
        <p className="lead">{t.lead}</p>
      </section>

      <section className="status-grid" aria-label="Connection status">
        <article className="status-card">
          <div className="status-heading"><span className={connected ? "dot good" : "dot muted"} /> {t.obs}</div>
          <strong>{connected ? t.connected : t.disconnected}</strong>
          <p>{connected ? endpoint : t.connectHint}</p>
        </article>
        <article className="status-card">
          <div className="status-heading"><span className={stream.outputActive ? "dot good" : "dot muted"} /> {t.live}</div>
          <strong>{stream.outputActive ? t.streaming : t.notStreaming}</strong>
          <p>{stream.outputActive ? (stream.outputTimecode ?? "OBS reports an active output") : "OBS stream output state"}</p>
        </article>
        <article className="status-card">
          <div className="status-heading">{t.destinations}</div>
          <strong>YouTube + Facebook</strong>
          <p>Aitum Multistream setup is managed in its OBS dock.</p>
        </article>
      </section>

      <section className="workspace obs-workspace">
        <div className="section-head">
          <div><p className="eyebrow">OBS WEBSOCKET 5.x</p><h2>Production controls</h2></div>
          {connected && <span className="connected-pill">● Connected</span>}
        </div>
        {!connected ? (
          <div className="connect-grid">
            <label>{t.endpoint}<input value={endpoint} onChange={(event) => setEndpoint(event.target.value)} spellCheck={false} autoComplete="off" /></label>
            <label>{t.password}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" /></label>
            {window.churchOS && <label className="remember-secret"><input type="checkbox" checked={rememberPassword} onChange={(event) => setRememberPassword(event.target.checked)} />{locale === "te" ? "ఈ పరికరంలో OS సురక్షిత నిల్వలో గుర్తుంచుకో" : "Remember securely on this device (OS credential vault)"}</label>}
            <button className="primary-button" disabled={connecting || !endpoint.trim()} onClick={() => void connect()}>{connecting ? "Connecting…" : t.connect}</button>
          </div>
        ) : (
          <div className="control-grid">
            <label>{t.scenes}
              <select value={selectedScene} onChange={(event) => setSelectedScene(event.target.value)}>
                <option value="">{t.chooseScene}</option>
                {scenes.map((scene) => <option key={scene.sceneUuid ?? scene.sceneName} value={scene.sceneName}>{scene.sceneName}</option>)}
              </select>
            </label>
            <button className="secondary-button" disabled={busy || !selectedScene} onClick={() => void switchScene()}>{t.switchScene}</button>
            <button className={stream.outputActive ? "danger-button" : "primary-button"} disabled={busy} onClick={() => void toggleStream()}>{stream.outputActive ? t.stop : t.start}</button>
            <button className="secondary-button" disabled={busy} onClick={() => void runObsAction(refreshStatus)}>{t.refresh}</button>
            <button className={recording.outputActive ? "danger-button" : "secondary-button"} disabled={busy} onClick={() => void toggleRecording()}>{recording.outputActive ? (locale === "te" ? "రికార్డింగ్ ఆపు" : "Stop recording") : (locale === "te" ? "రికార్డింగ్ ప్రారంభించు" : "Start recording")}</button>
            <button className="text-button" onClick={disconnect}>{t.disconnect}</button>
          </div>
        )}
        {error && <p className="error-message" role="alert">{t.error}: {error}</p>}
        <p className="security-note">{recording.outputActive ? (locale === "te" ? "రికార్డింగ్ జరుగుతోంది" : "Recording active") : (locale === "te" ? "రికార్డింగ్ లేదు" : "Recording inactive")}. Password is saved only when you opt in; the desktop vault uses OS encryption. Keep OBS WebSocket on localhost or a trusted private LAN; never expose port 4455 to the public internet.</p>
      </section>

      <section className="workspace" aria-live="polite">
        <div className="section-head">
          <div><p className="eyebrow">AUTOMATIC PREFLIGHT · OBS</p><h2>{locale === "te" ? "లైవ్‌కు ముందు ఆటోమేటిక్ తనిఖీ" : "Automatic pre-live checks"}</h2><p className="planner-subtitle">{locale === "te" ? "OBS నుంచి నిజంగా అందిన స్థితి మాత్రమే చూపిస్తుంది. ఇది స్ట్రీమ్‌ను ప్రారంభించదు." : "Shows only state actually reported by OBS. It never starts or changes a stream."}</p></div>
          <span className={preflight.level === "ready" ? "connected-pill" : preflight.level === "blocked" ? "error-message" : "tool-state"}>{preflight.level.toUpperCase()}</span>
        </div>
        <div className="checklist">
          {preflight.checks.map((check) => {
            const labels: Record<string, [string, string]> = {
              obs: ["OBS authenticated connection", "OBS కనెక్షన్"],
              scenes: ["OBS scene collection", "OBS సీన్స్"],
              "program-scene": ["Current program scene", "ప్రస్తుత ప్రోగ్రామ్ సీన్"],
              "audio-meters": ["OBS audio input meters", "OBS ఆడియో ఇన్‌పుట్ మీటర్లు"],
              "stream-output": ["Stream reconnect state", "స్ట్రీమ్ రీకనెక్షన్ స్థితి"],
              openlp: ["OpenLP API connection", "OpenLP కనెక్షన్"],
              "openlp-service": ["OpenLP service items", "OpenLP సేవా అంశాలు"],
              "disk-space": ["Local disk capacity", "లోకల్ డిస్క్ నిల్వ"],
            };
            const label = labels[check.id] ?? [check.id, check.id];
            return <div className="check-row" key={check.id}>
              <span className={check.status === "pass" ? "dot good" : check.status === "blocked" ? "dot danger" : "dot muted"} />
              <span><strong>{locale === "te" ? label[1] : label[0]}</strong><small>{check.status.toUpperCase()} · {check.detail}</small></span>
            </div>;
          })}
        </div>
        <p className="security-note">{locale === "te" ? "కెమెరా ఫ్రేమింగ్, మైక్‌లో నిజమైన శబ్దం, ఇంటర్నెట్ అప్‌లోడ్ వేగం, YouTube/Facebook గమ్యస్థాన ధృవీకరణ, OpenLP సేవా స్లైడ్స్ — వీటిని ఆపరేటర్ స్వయంగా పరీక్షించాలి. నెట్‌వర్క్ ఇంటర్‌ఫేస్ ఉండటం ఇంటర్నెట్ లేదా అప్‌లోడ్ వేగానికి ఆధారం కాదు." : "Operator must still verify camera framing, real microphone signal, OpenLP service content, internet upload speed and YouTube/Facebook destination credentials. A network interface does not prove internet access or upload speed."}</p>
      </section>

      <section className="workspace">
        <div className="section-head">
          <div><p className="eyebrow">BEFORE YOU GO LIVE</p><h2>{t.readiness}</h2></div>
          <div className="progress"><strong>{completed}/{checklistItems[locale].length}</strong><span>{t.checks}</span></div>
        </div>
        <div className="progress-track"><span style={{ width: `${(completed / checklistItems[locale].length) * 100}%` }} /></div>
        <div className="checklist">
          {checklistItems[locale].map((item, index) => (
            <label className={checked[index] ? "check-row checked" : "check-row"} key={item}>
              <input type="checkbox" checked={checked[index] ?? false} onChange={() => setChecked((current) => current.map((value, itemIndex) => itemIndex === index ? !value : value))} />
              <span className="custom-check" aria-hidden="true">{checked[index] ? "✓" : ""}</span>
              <span>{item}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="workspace" aria-live="polite">
        <div className="section-head"><div><p className="eyebrow">OBS GETSTATS · 5 SECOND POLLING</p><h2>{locale === "te" ? "లైవ్ స్ట్రీమ్ హెల్త్" : "Live stream health"}</h2></div><span className={health.level === "healthy" ? "connected-pill" : "tool-state"}>{health.level.toUpperCase()} {health.score === null ? "" : `· ${health.score}/100`}</span></div>
        <div className="tool-grid">
          <article><strong>{locale === "te" ? "FPS" : "Active FPS"}</strong><p>{health.metrics.fps?.toFixed(1) ?? "—"}</p></article>
          <article><strong>CPU</strong><p>{health.metrics.cpuPercent?.toFixed(1) ?? "—"}{health.metrics.cpuPercent === undefined ? "" : "%"}</p></article>
          <article><strong>{locale === "te" ? "Output dropped" : "Output dropped"}</strong><p>{health.metrics.outputDroppedPercent?.toFixed(2) ?? "—"}{health.metrics.outputDroppedPercent === undefined ? "" : "%"}</p></article>
          <article><strong>{locale === "te" ? "Render skipped" : "Render skipped"}</strong><p>{health.metrics.renderSkippedPercent?.toFixed(2) ?? "—"}{health.metrics.renderSkippedPercent === undefined ? "" : "%"}</p></article>
          <article><strong>{locale === "te" ? "సగటు బిట్‌రేట్" : "Average output bitrate"}</strong><p>{estimateAverageBitrateKbps(stream.outputBytes, stream.outputDuration === undefined ? undefined : stream.outputDuration / 1000)?.toFixed(0) ?? "—"} kbps</p></article>
          <article><strong>{locale === "te" ? "రీకనెక్షన్ స్థితి" : "Reconnect state"}</strong><p>{stream.outputReconnecting ? (locale === "te" ? "మళ్లీ కనెక్ట్ అవుతోంది" : "Reconnecting") : (stream.outputActive ? (locale === "te" ? "కనెక్ట్ అయింది" : "Connected") : (locale === "te" ? "స్ట్రీమ్ లేదు" : "Not streaming"))}</p></article>
          <article><strong>{locale === "te" ? "నెట్‌వర్క్ రద్దీ" : "Output congestion"}</strong><p>{watchdog.congestionPercent?.toFixed(1) ?? "—"}{watchdog.congestionPercent === undefined ? "" : "%"}</p></article>
        </div>
        {health.issues.map((issue) => <p className={health.level === "critical" ? "error-message" : "security-note"} key={issue}>{issue}</p>)}
        {watchdog.alerts.map((alert) => <p className={watchdog.level === "critical" ? "error-message" : "security-note"} key={alert}>{locale === "te" ? (alert.includes("reconnecting") ? "OBS స్ట్రీమ్ మళ్లీ కనెక్ట్ అవుతోంది. ప్లాట్‌ఫారమ్ స్టేటస్‌ను పరిశీలించండి." : alert.includes("congestion") ? "స్ట్రీమ్ నెట్‌వర్క్ రద్దీ ఎక్కువగా ఉంది. అప్‌లోడ్ బ్యాండ్‌విడ్త్, OBS బిట్‌రేట్‌ను తనిఖీ చేయండి." : "స్ట్రీమ్‌లో ఫ్రేమ్‌లు స్కిప్ అవుతున్నాయి. OBS పనితీరును తనిఖీ చేయండి.") : alert}</p>)}
        <div className="audio-meter-panel">
          <div className="audio-meter-heading"><strong>{locale === "te" ? "లైవ్ ఆడియో పీక్ మీటర్లు" : "Live audio peak meters"}</strong><span>{audioPeaks.length ? (locale === "te" ? "OBS నుంచి లైవ్ డేటా" : "Live from OBS") : (locale === "te" ? "ఆడియో మీటర్ డేటా కోసం వేచి ఉంది" : "Waiting for OBS audio meter data")}</span></div>
          {audioPeaks.map((meter) => {
            const status = audioPeakStatus(meter.peakDbfs);
            const width = Math.max(0, Math.min(100, ((meter.peakDbfs + 60) / 60) * 100));
            return <div className="audio-meter-row" key={meter.inputName}><div><strong>{meter.inputName}</strong><span className={`audio-level ${status}`}>{meter.peakDbfs.toFixed(1)} dBFS</span></div><div className="audio-meter-track"><span className={status} style={{ width: `${width}%` }} /></div>{status === "clipping-risk" && <small>{locale === "te" ? "క్లిప్పింగ్ ప్రమాదం — మిక్సర్/OBS గెయిన్ తగ్గించండి." : "Clipping risk — check mixer and OBS gain."}</small>}{status === "hot" && <small>{locale === "te" ? "ఆడియో స్థాయి చాలా ఎక్కువగా ఉంది." : "Audio peak is close to clipping."}</small>}</div>;
          })}
        </div>
        <p className="security-note">OBS statistics are sampled locally every 5 seconds. Audio meters use OBS InputVolumeMeters events. Alerts are advisory; this monitor does not silently change mixer/encoder settings or restart a live stream.</p>
      </section>

      <DiagnosticsPanel locale={locale} onStorageReadiness={onStorageReadiness} />

      <ServicePlanner locale={locale} scenes={scenes} />

      <MediaLibraryPanel locale={locale} />

      <AutonomyPanel locale={locale} connected={connected} streamActive={stream.outputActive} recordingActive={recording.outputActive} scenes={scenes} execute={executeAutomation} />

      <OpenLpPanel locale={locale} onReadinessChange={onOpenLpReadinessChange} />

      <section className="workspace">
        <div className="section-head"><div><p className="eyebrow">CONNECTED WORKFLOW</p><h2>{t.setup}</h2></div></div>
        <div className="tool-grid">
          <article><strong>OBS Studio</strong><p>{t.toolObs}</p><span className={connected ? "tool-state good-text" : "tool-state"}>{connected ? t.connected : "Setup required"}</span></article>
          <article><strong>Aitum Multistream</strong><p>{t.toolAitum}</p><span className="tool-state">Configure in OBS dock</span></article>
          <article><strong>OpenLP</strong><p>{t.toolOpenlp}</p><span className="tool-state">Remote API setup required</span></article>
          <article><strong>Crater</strong><p>{t.toolCrater}</p><span className="tool-state">NDI / display setup required</span></article>
          <article><strong>Bible Song Pro</strong><p>{t.toolBible}</p><span className="tool-state">OBS dock + browser source</span></article>
        </div>
        <p className="security-note">These are integration setup states, not proof that each external application is installed or connected. Their own features remain in their respective apps.</p>
      </section>

      <section className="workspace">
        <div className="section-head"><div><p className="eyebrow">PUBLIC PLAYBACK</p><h2>{t.website}</h2></div></div>
        <p className="player-hint">{t.websiteHint}</p>
        <div className="player-form">
          <select aria-label="Player platform" value={playerPlatform} onChange={(event) => { setPlayerPlatform(event.target.value as "youtube" | "facebook"); setPlayerUrl(""); }}><option value="youtube">YouTube</option><option value="facebook">Facebook</option></select>
          <input value={playerInput} onChange={(event) => setPlayerInput(event.target.value)} placeholder={playerPlatform === "youtube" ? "https://www.youtube.com/watch?v=…" : "https://www.facebook.com/page/videos/…"} />
          <button className="primary-button" onClick={showPlayer}>{t.savePlayer}</button>
        </div>
        <div className="player-frame">
          {playerUrl ? <iframe src={playerUrl} title={t.websiteTitle} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /> : <p>{t.noPlayer}</p>}
        </div>
        <p className="security-note">This embeds a public YouTube or Facebook video URL using the platform player. Private streams and audience-restricted videos may not be embeddable. For the church website, use the platform-approved public embed and test it on mobile; no stream keys or login tokens are used here.</p>
      </section>

      <footer><span>{t.footer}</span><span>OBS status is live only while locally connected</span></footer>
    </main>
  );
}
