import { useEffect, useMemo, useState } from "react";
import { OpenLpClient, type OpenLpServiceItem, type OpenLpSlide } from "./openlp-client";

type Locale = "en" | "te";
const copy = {
  en: { eyebrow: "OPENLP WEB API v2", title: "Worship service controls", connected: "Connected", endpoint: "OpenLP Remote URL", username: "Username (if enabled)", password: "Password (if enabled)", connect: "Connect OpenLP", connecting: "Connecting…", loaded: "Loaded service item", choose: "Choose a service item", showItem: "Show item live", prevItem: "Previous item", nextItem: "Next item", prevSlide: "Previous slide", nextSlide: "Next slide", show: "Show projection", blank: "Blank projection", refresh: "Refresh", disconnect: "Disconnect", liveSlides: "Live slides", security: "Controls use OpenLP’s documented local API. Keep the remote interface on a trusted church LAN; passwords can be remembered with OS encryption, while the session token stays in memory.", failed: "OpenLP request failed.",
  },
  te: { eyebrow: "OPENLP వెబ్ API v2", title: "ఆరాధన కార్యక్రమ నియంత్రణలు", connected: "కనెక్ట్ అయింది", endpoint: "OpenLP రిమోట్ URL", username: "యూజర్ పేరు (అవసరమైతే)", password: "పాస్‌వర్డ్ (అవసరమైతే)", connect: "OpenLP కనెక్ట్ చేయి", connecting: "కనెక్ట్ అవుతోంది…", loaded: "లోడ్ చేసిన కార్యక్రమ అంశం", choose: "కార్యక్రమ అంశాన్ని ఎంచుకోండి", showItem: "ఎంచుకున్న అంశాన్ని చూపించు", prevItem: "మునుపటి అంశం", nextItem: "తదుపరి అంశం", prevSlide: "మునుపటి స్లైడ్", nextSlide: "తదుపరి స్లైడ్", show: "ప్రొజెక్షన్ చూపించు", blank: "ప్రొజెక్షన్ ఖాళీ చేయి", refresh: "రిఫ్రెష్", disconnect: "డిస్‌కనెక్ట్", liveSlides: "ప్రస్తుత స్లైడ్లు", security: "OpenLP అధికారిక స్థానిక API ద్వారా నియంత్రణలు పనిచేస్తాయి. రిమోట్ ఇంటర్‌ఫేస్‌ను నమ్మకమైన చర్చి LAN లో మాత్రమే ఉంచండి. పాస్‌వర్డ్‌ను OS సురక్షిత ఎన్‌క్రిప్షన్‌తో గుర్తుంచుకోవచ్చు; సెషన్ టోకెన్ మెమరీలోనే ఉంటుంది.", failed: "OpenLP అభ్యర్థన విఫలమైంది.",
  },
};

export function OpenLpPanel({ locale = "en", onReadinessChange }: { locale?: Locale; onReadinessChange?: (status: { connected: boolean; serviceItemCount: number }) => void }) {
  const t = copy[locale];
  const client = useMemo(() => new OpenLpClient(), []);
  const [endpoint, setEndpoint] = useState("http://127.0.0.1:4316");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberPassword, setRememberPassword] = useState(false);
  const [connected, setConnected] = useState(false);
  const [items, setItems] = useState<OpenLpServiceItem[]>([]);
  const [slides, setSlides] = useState<OpenLpSlide[]>([]);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => () => client.disconnect(), [client]);
  useEffect(() => { onReadinessChange?.({ connected, serviceItemCount: items.length }); }, [connected, items.length, onReadinessChange]);
  useEffect(() => {
    let active = true;
    if (window.churchOS) {
      void window.churchOS.getSecret("openlp.password").then((saved) => {
        if (active && saved) { setPassword(saved); setRememberPassword(true); }
      }).catch(() => undefined);
    }
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!connected) return;
    const timer = window.setInterval(async () => {
      try {
        await refresh();
      } catch (e) {
        client.disconnect();
        setConnected(false);
        setItems([]);
        setSlides([]);
        setSelected("");
        setError(e instanceof Error ? e.message : t.failed);
      }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [connected, client]);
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
    catch (e) { setError(e instanceof Error ? e.message : t.failed); }
    finally { setBusy(false); }
  }
  async function connect() {
    setBusy(true); setError("");
    try {
      await client.connect(endpoint, username, password);
      setConnected(true);
      await refresh();
      if (window.churchOS) {
        try {
          if (rememberPassword) await window.churchOS.saveSecret("openlp.password", password);
          else await window.churchOS.deleteSecret("openlp.password");
        } catch (vaultError) {
          setError(locale === "te" ? "OpenLP కనెక్ట్ అయింది; పాస్‌వర్డ్‌ను OS సురక్షిత నిల్వలో సేవ్ చేయలేకపోయాం." : `OpenLP connected, but the password could not be saved in OS secure storage: ${vaultError instanceof Error ? vaultError.message : "secure storage unavailable"}`);
        }
      }
      setPassword("");
    }
    catch (e) { client.disconnect(); setConnected(false); setError(e instanceof Error ? e.message : "OpenLP connection failed."); }
    finally { setBusy(false); }
  }
  function disconnect() { client.disconnect(); setConnected(false); setItems([]); setSlides([]); setSelected(""); }
  return <section className="workspace obs-workspace">
    <div className="section-head"><div><p className="eyebrow">{t.eyebrow}</p><h2>{t.title}</h2></div>{connected && <span className="connected-pill">● {t.connected}</span>}</div>
    {!connected ? <div className="connect-grid openlp-connect">
      <label>{t.endpoint}<input value={endpoint} onChange={e => setEndpoint(e.target.value)} spellCheck={false}/></label>
      <label>{t.username}<input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username"/></label>
      <label>{t.password}<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password"/></label>
      {window.churchOS && <label className="remember-secret"><input type="checkbox" checked={rememberPassword} onChange={e => setRememberPassword(e.target.checked)}/>{locale === "te" ? "ఈ పరికరంలో OS సురక్షిత నిల్వలో గుర్తుంచుకో" : "Remember securely on this device (OS credential vault)"}</label>}
      <button className="primary-button" disabled={busy || !endpoint.trim()} onClick={() => void connect()}>{busy ? t.connecting : t.connect}</button>
    </div> : <>
      <div className="control-grid">
        <label>{t.loaded}<select value={selected} onChange={e => setSelected(e.target.value)}><option value="">{t.choose}</option>{items.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        <button className="secondary-button" disabled={busy || !selected} onClick={() => void run(() => client.showItem(selected))}>{t.showItem}</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(() => client.previousItem())}>{t.prevItem}</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(() => client.nextItem())}>{t.nextItem}</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(() => client.previousSlide())}>{t.prevSlide}</button>
        <button className="primary-button" disabled={busy} onClick={() => void run(() => client.nextSlide())}>{t.nextSlide}</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(() => client.setDisplay("show"))}>{t.show}</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(() => client.setDisplay("blank"))}>{t.blank}</button>
        <button className="secondary-button" disabled={busy} onClick={() => void run(refresh)}>{t.refresh}</button>
        <button className="text-button" onClick={disconnect}>{t.disconnect}</button>
      </div>
      <div className="openlp-slides"><strong>{t.liveSlides} ({slides.length})</strong><div>{slides.map((slide, i) => <span key={i} className={slide.selected ? "openlp-slide active" : "openlp-slide"}>{slide.title || slide.text || `Slide ${i + 1}`}</span>)}</div></div>
    </>}
    {error && <p className="error-message" role="alert">{error}</p>}
    <p className="security-note">{t.security}</p>
  </section>;
}
