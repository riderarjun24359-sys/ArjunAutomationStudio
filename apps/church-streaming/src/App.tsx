import { useState } from "react";

const checklistItems = [
  "Camera framing and focus checked",
  "Mixer audio tested (no clipping or hum)",
  "Worship slides / sermon visuals ready",
  "Internet upload speed checked",
  "OBS scenes and stream destination checked",
  "Private or unlisted test playback verified",
];

export function App() {
  const [checked, setChecked] = useState<boolean[]>(checklistItems.map(() => false));
  const completed = checked.filter(Boolean).length;

  function toggle(index: number) {
    setChecked((current) => current.map((value, item) => item === index ? !value : value));
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Arjun Church Streaming OS home">
          <span className="brand-mark">A</span>
          <span><strong>Arjun</strong><small>CHURCH STREAMING OS</small></span>
        </a>
        <span className="environment">LOCAL OPERATOR CONSOLE</span>
      </header>

      <section className="intro">
        <p className="eyebrow">SUNDAY SERVICE · CONTROL ROOM</p>
        <h1>Make every service<br /><em>ready to reach.</em></h1>
        <p className="lead">A simple control room for your church livestream. Prepare your service, check your setup, and keep your team in sync.</p>
      </section>

      <section className="status-grid" aria-label="Connection status">
        <article className="status-card">
          <div className="status-heading"><span className="dot muted" /> OBS CONNECTION</div>
          <strong>Not connected</strong>
          <p>OBS integration is not enabled in this preview.</p>
        </article>
        <article className="status-card">
          <div className="status-heading"><span className="dot muted" /> LIVE STATUS</div>
          <strong>Not streaming</strong>
          <p>This screen does not start or stop a public stream.</p>
        </article>
        <article className="status-card">
          <div className="status-heading">DESTINATIONS</div>
          <strong>YouTube + Facebook</strong>
          <p>Configure destinations securely inside OBS.</p>
        </article>
      </section>

      <section className="workspace">
        <div className="section-head">
          <div><p className="eyebrow">BEFORE YOU GO LIVE</p><h2>Service readiness</h2></div>
          <div className="progress"><strong>{completed}/{checklistItems.length}</strong><span>checks complete</span></div>
        </div>
        <div className="progress-track"><span style={{ width: `${(completed / checklistItems.length) * 100}%` }} /></div>
        <div className="checklist">
          {checklistItems.map((item, index) => (
            <label className={checked[index] ? "check-row checked" : "check-row"} key={item}>
              <input type="checkbox" checked={checked[index]} onChange={() => toggle(index)} />
              <span className="custom-check" aria-hidden="true">{checked[index] ? "✓" : ""}</span>
              <span>{item}</span>
            </label>
          ))}
        </div>
        <div className="notice">
          <span className="notice-icon">i</span>
          <p><strong>Preview mode.</strong> Checklist progress is kept only in this browser session. OBS controls, camera capture, recording, and live streaming are not connected yet.</p>
        </div>
      </section>

      <footer><span>ARJUN AUTOMATION</span><span>Built for churches · Telugu-first support planned</span></footer>
    </main>
  );
}
