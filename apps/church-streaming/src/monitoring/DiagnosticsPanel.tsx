import { useEffect, useState } from "react";

type Diagnostics = {
  generatedAt: string;
  app: { name: string; diagnosticVersion: number };
  system: { platform: string; architecture: string; osRelease: string; cpuCoreCount: number; totalMemoryBytes: number; freeMemoryBytes: number; uptimeSeconds: number };
  storage: { available: boolean; totalBytes: number | null; freeBytes: number | null };
  network: { detectedInterfaceCount: number; nonLoopbackInterfaceCount: number; internetConnectivityVerified: false; note: string };
  privacy: Record<string, boolean>;
};

function bytes(value: number | null) {
  if (value === null) return "Unavailable";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let amount = value; let index = 0;
  while (amount >= 1024 && index < units.length - 1) { amount /= 1024; index += 1; }
  return `${amount.toFixed(index > 1 ? 1 : 0)} ${units[index]}`;
}

export function DiagnosticsPanel({ locale, onStorageReadiness }: { locale: "en" | "te"; onStorageReadiness?: (storage: { available: boolean; freeBytes: number | null }) => void }) {
  const te = locale === "te";
  const [report, setReport] = useState<Diagnostics | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    if (!window.churchOS) { setStatus(te ? "పూర్తి డయాగ్నస్టిక్స్ కోసం Desktop app అవసరం." : "Install the desktop app to access system diagnostics."); return; }
    const next = await window.churchOS.getSystemDiagnostics();
    setReport(next);
    onStorageReadiness?.({ available: next.storage.available, freeBytes: next.storage.freeBytes });
  }
  useEffect(() => { void refresh().catch((error) => setStatus(error instanceof Error ? error.message : "Diagnostics unavailable.")); }, []);

  async function exportReport() {
    if (!window.churchOS) return;
    setBusy(true); setStatus("");
    try {
      const result = await window.churchOS.exportSystemDiagnostics();
      setStatus(result.saved ? (te ? "డయాగ్నస్టిక్స్ ఫైల్ సేవ్ అయింది." : "Diagnostics report exported.") : (te ? "Export రద్దు చేశారు." : "Export cancelled."));
    } catch (error) { setStatus(error instanceof Error ? error.message : "Export failed."); }
    finally { setBusy(false); }
  }

  return <section className="workspace">
    <div className="section-head"><div><p className="eyebrow">LOCAL PREFLIGHT · PRIVACY-SAFE</p><h2>{te ? "సిస్టమ్ డయాగ్నస్టిక్స్" : "System diagnostics"}</h2><p className="planner-subtitle">{te ? "స్ట్రీమింగ్‌కు ముందు కంప్యూటర్ వనరులు, నిల్వ, నెట్‌వర్క్ ఇంటర్‌ఫేస్‌లను పరిశీలించండి." : "Inspect local computer resources, storage and network interface presence before a service."}</p></div></div>
    {!report ? <p className="security-note">{te ? "డయాగ్నస్టిక్స్ లోడ్ అవుతున్నాయి…" : "Loading diagnostics…"}</p> : <>
      <div className="tool-grid">
        <article><strong>{te ? "Operating System" : "Operating system"}</strong><p>{report.system.platform} · {report.system.architecture}<br />{report.system.osRelease}</p></article>
        <article><strong>{te ? "Memory" : "Memory"}</strong><p>{bytes(report.system.freeMemoryBytes)} {te ? "free of" : "free of"} {bytes(report.system.totalMemoryBytes)}</p></article>
        <article><strong>{te ? "Disk storage" : "Disk storage"}</strong><p>{report.storage.available ? `${bytes(report.storage.freeBytes)} free of ${bytes(report.storage.totalBytes)}` : (te ? "లభ్యం కాదు" : "Unavailable")}</p></article>
        <article><strong>{te ? "Network interfaces" : "Network interfaces"}</strong><p>{report.network.nonLoopbackInterfaceCount} {te ? "non-loopback interfaces" : "non-loopback interfaces"}<br />{te ? "ఇంటర్నెట్ స్పీడ్ పరీక్షించలేదు" : "Internet speed not tested"}</p></article>
        <article><strong>{te ? "CPU cores" : "CPU cores"}</strong><p>{report.system.cpuCoreCount}</p></article>
        <article><strong>{te ? "Report generated" : "Report generated"}</strong><p>{new Date(report.generatedAt).toLocaleString()}</p></article>
      </div>
      <p className="security-note">{report.network.note} {te ? "ఈ నివేదికలో IP చిరునామాలు, MAC చిరునామాలు, కంప్యూటర్ పేరు, పాస్‌వర్డ్‌లు, స్ట్రీమ్ కీలు ఉండవు." : "The report excludes IP addresses, MAC addresses, host name, passwords and stream keys."}</p>
      <div className="planner-actions"><button className="secondary-button" onClick={() => void refresh()}>{te ? "మళ్లీ తనిఖీ" : "Refresh checks"}</button><button className="primary-button" disabled={busy} onClick={() => void exportReport()}>{busy ? "…" : (te ? "JSON నివేదిక Export" : "Export JSON report")}</button></div>
    </>}
    {status && <p className="security-note" role="status">{status}</p>}
  </section>;
}
