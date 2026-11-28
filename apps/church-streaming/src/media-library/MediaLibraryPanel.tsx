import { useEffect, useState } from "react";

type MediaItem = {
  id: string; name: string; category: string; tags: string[]; license: string;
  attribution: string; size: number; checksum: string; extension: string; importedAt: string;
};

const copy = {
  en: {
    title: "Worship Media Library", subtitle: "Import and organize local worship media. Files are copied into this device's app data folder.",
    import: "Import media files", name: "Display name", category: "Category", tags: "Tags (comma separated)",
    license: "License / usage rights", attribution: "Attribution / source", save: "Save details", remove: "Remove",
    empty: "No media imported yet.", browser: "Media importing is available in the installed desktop app. Browser preview can only display saved metadata.",
    unknown: "Unknown — confirm usage rights before public streaming", duplicate: "Already in library; duplicate file was not copied.",
    saved: "Media imported into the local library.", removed: "Removed from this device's library.",
    categories: ["Worship songs", "Instrumental", "Videos", "Bible slides", "Images", "Presentations", "Other"],
    bytes: "bytes", hash: "SHA-256",
  },
  te: {
    title: "ఆరాధన మీడియా లైబ్రరీ", subtitle: "పాటలు, వీడియోలు, బైబిల్ స్లైడ్స్‌ను ఈ కంప్యూటర్‌లో భద్రపరచి నిర్వహించండి.",
    import: "మీడియా ఫైళ్లను Import చేయండి", name: "పేరు", category: "వర్గం", tags: "Tags (కామాతో విడదీయండి)",
    license: "లైసెన్స్ / వినియోగ హక్కులు", attribution: "మూలం / క్రెడిట్", save: "వివరాలు సేవ్ చేయి", remove: "తొలగించు",
    empty: "ఇంకా మీడియా ఫైళ్లు లేవు.", browser: "మీడియా Import చేయడానికి Desktop app అవసరం. Browser previewలో వివరాలు మాత్రమే కనిపిస్తాయి.",
    unknown: "తెలియదు — పబ్లిక్ స్ట్రీమింగ్‌కు ముందు హక్కులు నిర్ధారించండి", duplicate: "ఈ ఫైల్ ఇప్పటికే ఉంది; రెండో కాపీ చేయలేదు.",
    saved: "మీడియా స్థానిక లైబ్రరీలో సేవ్ అయింది.", removed: "ఈ పరికరం లైబ్రరీ నుంచి తొలగించబడింది.",
    categories: ["ఆరాధన పాటలు", "Instrumental", "వీడియోలు", "బైబిల్ స్లైడ్స్", "చిత్రాలు", "ప్రెజెంటేషన్స్", "ఇతర"],
    bytes: "bytes", hash: "SHA-256",
  },
};

function sizeLabel(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export function MediaLibraryPanel({ locale }: { locale: "en" | "te" }) {
  const t = copy[locale];
  const [items, setItems] = useState<MediaItem[]>([]);
  const [category, setCategory] = useState(t.categories[0]);
  const [tags, setTags] = useState("");
  const [license, setLicense] = useState("unknown");
  const [attribution, setAttribution] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    if (!window.churchOS) return;
    setItems(await window.churchOS.listMedia());
  }

  useEffect(() => { void refresh().catch((error) => setStatus(error instanceof Error ? error.message : "Unable to load media library.")); }, []);

  async function importFiles() {
    if (!window.churchOS) { setStatus(t.browser); return; }
    setBusy(true); setStatus("");
    try {
      const imported = await window.churchOS.importMedia({
        category, tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        license, attribution,
      });
      await refresh();
      const duplicates = imported.filter((item) => item.duplicate).length;
      setStatus(duplicates ? t.duplicate : t.saved);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Media import failed.");
    } finally { setBusy(false); }
  }

  async function update(item: MediaItem) {
    if (!window.churchOS) return;
    const name = window.prompt(t.name, item.name);
    if (name === null) return;
    const rights = window.prompt(t.license, item.license);
    if (rights === null) return;
    const tagText = window.prompt(t.tags, item.tags.join(", "));
    if (tagText === null) return;
    try {
      await window.churchOS.updateMedia(item.id, { name, license: rights, tags: tagText.split(",").map((tag) => tag.trim()).filter(Boolean) });
      await refresh(); setStatus(t.saved);
    } catch (error) { setStatus(error instanceof Error ? error.message : "Unable to update media details."); }
  }

  async function remove(item: MediaItem) {
    if (!window.churchOS || !window.confirm(`${t.remove}: ${item.name}?`)) return;
    try { await window.churchOS.removeMedia(item.id); await refresh(); setStatus(t.removed); }
    catch (error) { setStatus(error instanceof Error ? error.message : "Unable to remove media."); }
  }

  return <section className="workspace media-library">
    <div className="section-head"><div><p className="eyebrow">LOCAL ASSET MANAGEMENT</p><h2>{t.title}</h2><p className="planner-subtitle">{t.subtitle}</p></div><strong>{items.length}</strong></div>
    <div className="planner-fields">
      <label>{t.category}<select value={category} onChange={(event) => setCategory(event.target.value)}>{t.categories.map((entry) => <option key={entry}>{entry}</option>)}</select></label>
      <label>{t.tags}<input value={tags} maxLength={500} onChange={(event) => setTags(event.target.value)} /></label>
      <label>{t.license}<input value={license} maxLength={160} onChange={(event) => setLicense(event.target.value)} /></label>
      <label>{t.attribution}<input value={attribution} maxLength={500} onChange={(event) => setAttribution(event.target.value)} /></label>
    </div>
    <div className="planner-actions"><button className="primary-button" disabled={busy} onClick={() => void importFiles()}>{busy ? "…" : t.import}</button></div>
    {items.length === 0 ? <p className="security-note">{t.empty}</p> : <div className="media-list">
      {items.map((item) => <article className="media-item" key={item.id}>
        <div className="media-item-head"><strong>{item.name}</strong><span>{item.extension} · {sizeLabel(item.size)}</span></div>
        <p>{item.category} · {item.tags.join(" · ") || "—"}</p>
        <p>{t.license}: {item.license} · {item.attribution || "—"}</p>
        <code>{t.hash}: {item.checksum}</code>
        <div className="cue-actions"><button className="text-button" onClick={() => void update(item)}>{t.save}</button><button className="text-button" onClick={() => void remove(item)}>{t.remove}</button></div>
      </article>)}
    </div>}
    {status && <p className="security-note" role="status">{status}</p>}
    <p className="security-note">SHA-256 checksums identify exact file content. Imported files are copied into local app storage; license fields are operator-entered records, not legal verification. {t.browser}</p>
  </section>;
}
