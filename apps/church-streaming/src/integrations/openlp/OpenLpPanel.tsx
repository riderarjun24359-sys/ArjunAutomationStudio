import { useEffect, useMemo, useState } from "react";
import { OpenLpClient, type OpenLpServiceItem, type OpenLpSlide } from "./openlp-client";

export function OpenLpPanel() {
  const client = useMemo(() => new OpenLpClient(), []);
  const [endpoint, setEndpoint] = useState("http://127.0.0.1:4316");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [connected, setConnected] = useState(false);
  const [items, setItems] = useState<OpenLpServiceItem[]>([]);
  const [slides, setSlides] = useState<OpenLpSlide[]>([]);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => () => client.disconnect(), [client]);
  async function refresh() {
    const [service, live] = await Promise.all([client.getService(), client.getLiveItems()]);
    setItems(Array.isArray(service) ? service : []);
    const liveSlides = Array.isArray(live.slides) ? live.slides : Array.isArray(live.item?.slides) ? live.item.slides : [];
    setSlides(liveSlides);
    const liveItem = (Array.isArray(service) ? service : []).find((item) => item.selected);
    setSelected(liveItem?.id ?? "");
  }
  async function run(action: () => Promise<unknown>) {
    setBusy(true); setError("");
    try { await action(); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "OpenLP request failed."); }
    finally { setBusy(false); }
  }
  async function connect() {
    setBusy(true); setError("");
    try {
      await client.connect(endpoint, username, password);
      setPassword(""); setConnected(true); await refresh();
    } catch (e) {
      client.disconnect(); setConnected(false);
      setError(e instanceof Error ? e.message : "OpenLP connection failed.");
    } finally { setBusy(false); }
  }
  function disconnect() { client.disconnect(); setConnected(false); setItems([]); setSlides([]); setSelected(""); }
  return <section className="workspace obs-workspace">
    <div className="section-head"><div><p className="eyebrow">OPENLP WEB API v2</p><h2>Worship service controls</h2></div>{connected && <span className="connected-pill">● Connected</span>}</div>
    {!connected ? <div className="connect-grid openlp-connect">
      <label>OpenLP Remote URL<input value={endpoint} onChange={e => setEndpoint(e.target.value)} spellCheck={false}/></label>
      <label>Username (if enabled)<input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username"/></label>
      <label>Password (if enabled)<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password"/></label>
      <button className="primary-button" disabled={busy || !endpoint.trim()} onClick={() => void connect()}>{busy ? "Connecting…" : "Connect OpenLP"}</button>
    </div> : <>
      <div className="control-grid">
        <label>Loaded service item<select value={selected} onChange={e => setSelected(e.target.value)}><option value="">Choose a service item</option>{items.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        <button className="secondary-button" disabled={busy || !selected} onClick={() => void run(() => client.showItem(selected))}>Show item live</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(() => client.previousItem())}>Previous item</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(() => client.nextItem())}>Next item</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(() => client.previousSlide())}>Previous slide</button>
        <button className="primary-button" disabled={busy} onClick={() => void run(() => client.nextSlide())}>Next slide</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(() => client.setDisplay("show"))}>Show projection</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(() => client.setDisplay("blank"))}>Blank projection</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(refresh)}>Refresh</button>
        <button className="text-button" onClick={disconnect}>Disconnect</button>
      </div>
      <div className="openlp-slides"><strong>Live slides ({slides.length})</strong><div>{slides.map((slide, i) => <span key={i} className={slide.selected ? "openlp-slide active" : "openlp-slide"}>{slide.title || slide.text || `Slide ${i + 1}`}</span>)}</div></div>
    </>}
    {error && <p className="error-message" role="alert">{error}</p>}
    <p className="security-note">Controls use OpenLP's documented local API. Keep the remote interface on a trusted church LAN; credentials and session token are held in memory only.</p>
  </section>;
}
