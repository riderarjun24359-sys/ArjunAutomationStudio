import { useEffect, useMemo, useRef, useState } from "react";
import {
  getServicePlanDuration,
  getServicePlanTimeline,
  type ServiceCueKind,
  type ServicePlan,
  type ServicePlanCategory,
  type ServicePlanItem,
} from "./service-plan-types";

type Props = { locale: "en" | "te"; scenes: Array<{ sceneName: string }> };
const STORAGE_KEY = "arjun-church-service-plans-v1";

const labels = {
  en: {
    title: "Church service planner", subtitle: "Build an editable run-of-show with timings, owners and operator cues.",
    plans: "Saved service plans", create: "New plan", starter: "Add starter templates",
    titleLabel: "Service title", category: "Service type", description: "Service notes",
    save: "Save plan", delete: "Delete plan", addCue: "Add service item", export: "Export JSON",
    import: "Import JSON", print: "Print rundown", noPlans: "No service plans yet. Create one or add the starter templates.",
    item: "Service item", kind: "Cue type", duration: "Minutes", owner: "Responsible person",
    scene: "OBS scene reference", notes: "Operator notes / slide reference",
    moveUp: "Move up", moveDown: "Move down", remove: "Remove",
    total: "Total duration", timeline: "Run-of-show timeline", cue: "Cue",
    saved: "Saved locally", deleteConfirm: "Delete this service plan? This cannot be undone.",
    importError: "Could not import this file. Use a valid Arjun service-plan JSON export.",
    templateAdded: "Starter service plans added. Edit the people, durations and cues for your church.",
    browserNote: "Browser preview saves plans in this browser. The desktop app stores them in its local SQLite database.",
    categories: { "sunday-worship": "Sunday worship", "prayer-meeting": "Prayer meeting", "youth-service": "Youth service", "special-event": "Special event", funeral: "Funeral service", conference: "Conference", custom: "Custom" },
    kinds: { welcome: "Welcome", worship: "Worship / songs", prayer: "Prayer", scripture: "Scripture reading", sermon: "Sermon / message", offering: "Offering", announcement: "Announcements", media: "Video / media", transition: "Transition", closing: "Closing", custom: "Other" },
  },
  te: {
    title: "చర్చి ఆరాధన ప్లానర్", subtitle: "సమయాలు, బాధ్యతలు, ఆపరేటర్ సూచనలతో ఆరాధన క్రమాన్ని తయారు చేయండి.",
    plans: "సేవ్ చేసిన ఆరాధన ప్లాన్లు", create: "కొత్త ప్లాన్", starter: "ప్రారంభ టెంప్లేట్లు జోడించు",
    titleLabel: "ఆరాధన పేరు", category: "ఆరాధన రకం", description: "ఆరాధన గమనికలు",
    save: "ప్లాన్ సేవ్ చేయి", delete: "ప్లాన్ తొలగించు", addCue: "అంశం జోడించు", export: "JSON ఎగుమతి",
    import: "JSON దిగుమతి", print: "రన్‌డౌన్ ప్రింట్", noPlans: "ఇంకా ప్లాన్లు లేవు. కొత్తది సృష్టించండి లేదా ప్రారంభ టెంప్లేట్లు జోడించండి.",
    item: "కార్యక్రమ అంశం", kind: "సూచన రకం", duration: "నిమిషాలు", owner: "బాధ్యత వహించే వ్యక్తి",
    scene: "OBS సీన్ సూచన", notes: "ఆపరేటర్ గమనికలు / స్లైడ్ సూచన",
    moveUp: "పైకి", moveDown: "కిందికి", remove: "తొలగించు",
    total: "మొత్తం సమయం", timeline: "ఆరాధన క్రమం", cue: "సూచన",
    saved: "లోకల్‌గా సేవ్ అయింది", deleteConfirm: "ఈ ఆరాధన ప్లాన్ తొలగించాలా? తిరిగి పొందలేరు.",
    importError: "ఈ ఫైల్ దిగుమతి కాలేదు. సరైన Arjun service-plan JSON ఫైల్ ఉపయోగించండి.",
    templateAdded: "ప్రారంభ ప్లాన్లు జోడించబడ్డాయి. మీ చర్చికి తగినట్లు పేర్లు, సమయాలు మార్చండి.",
    browserNote: "బ్రౌజర్ ప్రివ్యూలో ఈ బ్రౌజర్‌లో సేవ్ అవుతాయి. డెస్క్‌టాప్ యాప్‌లో స్థానిక SQLite డేటాబేస్‌లో ఉంటాయి.",
    categories: { "sunday-worship": "ఆదివారం ఆరాధన", "prayer-meeting": "ప్రార్థనా సమావేశం", "youth-service": "యూత్ ఆరాధన", "special-event": "ప్రత్యేక కార్యక్రమం", funeral: "అంత్యక్రియల ఆరాధన", conference: "సదస్సు", custom: "ఇతర" },
    kinds: { welcome: "స్వాగతం", worship: "ఆరాధన / పాటలు", prayer: "ప్రార్థన", scripture: "బైబిల్ పఠనం", sermon: "సందేశం", offering: "కానుకలు", announcement: "ప్రకటనలు", media: "వీడియో / మీడియా", transition: "మార్పు", closing: "ముగింపు", custom: "ఇతర" },
  },
};

const uid = () => crypto.randomUUID().replaceAll("-", "");
function cue(title: string, kind: ServiceCueKind, durationMinutes: number): ServicePlanItem {
  return { id: uid(), title, kind, durationMinutes, owner: "", sceneName: "", notes: "" };
}
function starterPlans(): ServicePlan[] {
  const make = (title: string, category: ServicePlanCategory, description: string, items: ServicePlanItem[]): ServicePlan =>
    ({ id: uid(), title, category, description, items });
  return [
    make("Sunday Worship", "sunday-worship", "Editable order for a regular Sunday service.", [
      cue("Welcome and opening", "welcome", 5), cue("Praise and worship", "worship", 20),
      cue("Opening prayer", "prayer", 5), cue("Scripture reading", "scripture", 5),
      cue("Sermon / message", "sermon", 30), cue("Offering", "offering", 5),
      cue("Announcements", "announcement", 5), cue("Closing prayer and blessing", "closing", 5),
    ]),
    make("Prayer Meeting", "prayer-meeting", "Adapt the prayer sections and leaders for your congregation.", [
      cue("Welcome", "welcome", 5), cue("Worship songs", "worship", 10),
      cue("Scripture and reflection", "scripture", 10), cue("Congregational prayer", "prayer", 30),
      cue("Closing", "closing", 5),
    ]),
    make("Youth Service", "youth-service", "Youth-led worship and message outline.", [
      cue("Welcome", "welcome", 5), cue("Youth worship", "worship", 15),
      cue("Testimony / media", "media", 10), cue("Scripture reading", "scripture", 5),
      cue("Message", "sermon", 20), cue("Prayer and response", "prayer", 10), cue("Closing", "closing", 5),
    ]),
    make("Special Event", "special-event", "Flexible outline for celebrations and church events.", [
      cue("Guest welcome", "welcome", 5), cue("Opening prayer", "prayer", 5),
      cue("Worship / special song", "worship", 15), cue("Event presentation", "media", 20),
      cue("Message / address", "sermon", 20), cue("Announcements and thanks", "announcement", 10),
      cue("Closing", "closing", 5),
    ]),
    make("Funeral Service", "funeral", "Sensitive, editable service outline; confirm the order with the family and church leadership.", [
      cue("Family and congregation welcome", "welcome", 5), cue("Opening prayer", "prayer", 5),
      cue("Hymns / worship", "worship", 10), cue("Scripture reading", "scripture", 10),
      cue("Message and remembrance", "sermon", 20), cue("Closing prayer", "closing", 5),
    ]),
  ];
}

export function ServicePlanner({ locale, scenes }: Props) {
  const t = labels[locale];
  const fileRef = useRef<HTMLInputElement>(null);
  const [plans, setPlans] = useState<ServicePlan[]>([]);
  const [activeId, setActiveId] = useState("");
  const [draft, setDraft] = useState<ServicePlan | null>(null);
  const [status, setStatus] = useState("");
  const activePlan = plans.find((plan) => plan.id === activeId) ?? null;
  const timeline = useMemo(() => draft ? getServicePlanTimeline(draft) : [], [draft]);
  const totalMinutes = draft ? getServicePlanDuration(draft) : 0;

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const saved = window.churchOS ? await window.churchOS.listServicePlans() :
          JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as ServicePlan[];
        if (active) {
          setPlans(saved);
          if (saved[0]) { setActiveId(saved[0].id); setDraft(saved[0]); }
        }
      } catch {
        if (active) setStatus("Service plan storage is unavailable.");
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  function selectPlan(plan: ServicePlan) { setActiveId(plan.id); setDraft(structuredClone(plan)); setStatus(""); }
  function updateDraft(update: Partial<ServicePlan>) { setDraft((current) => current ? { ...current, ...update } : current); }
  function updateItem(id: string, update: Partial<ServicePlanItem>) {
    setDraft((current) => current ? { ...current, items: current.items.map((item) => item.id === id ? { ...item, ...update } : item) } : current);
  }
  function moveItem(index: number, offset: number) {
    setDraft((current) => {
      if (!current) return current;
      const nextIndex = index + offset;
      if (nextIndex < 0 || nextIndex >= current.items.length) return current;
      const items = [...current.items];
      [items[index], items[nextIndex]] = [items[nextIndex]!, items[index]!];
      return { ...current, items };
    });
  }
  async function persist(plan: ServicePlan) {
    try {
      const saved = window.churchOS ? await window.churchOS.saveServicePlan(plan) : (() => {
        const next = [...plans.filter((item) => item.id !== plan.id), plan];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return plan;
      })();
      if (!saved) throw new Error("Service plan was not saved.");
      setPlans((current) => [...current.filter((item) => item.id !== saved.id), saved].sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "")));
      setDraft(saved); setActiveId(saved.id); setStatus(t.saved);
    } catch (error) { setStatus(error instanceof Error ? error.message : "Could not save service plan."); }
  }
  async function createPlan() {
    const plan: ServicePlan = { id: uid(), title: locale === "te" ? "కొత్త ఆరాధన ప్లాన్" : "New service plan", category: "custom", description: "", items: [] };
    setDraft(plan); setActiveId(plan.id);
    await persist(plan);
  }
  async function addStarters() {
    const starters = starterPlans();
    try {
      for (const plan of starters) {
        if (window.churchOS) await window.churchOS.saveServicePlan(plan);
      }
      const next = window.churchOS ? await window.churchOS.listServicePlans() : [...plans, ...starters];
      if (!window.churchOS) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setPlans(next); if (next[0]) selectPlan(next[0]); setStatus(t.templateAdded);
    } catch (error) { setStatus(error instanceof Error ? error.message : "Could not add starter templates."); }
  }
  async function deletePlan() {
    if (!draft || !window.confirm(t.deleteConfirm)) return;
    try {
      if (window.churchOS) await window.churchOS.deleteServicePlan(draft.id);
      const next = plans.filter((plan) => plan.id !== draft.id);
      if (!window.churchOS) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setPlans(next);
      if (next[0]) selectPlan(next[0]); else { setDraft(null); setActiveId(""); }
    } catch (error) { setStatus(error instanceof Error ? error.message : "Could not delete service plan."); }
  }
  function exportPlan() {
    if (!draft) return;
    const blob = new Blob([JSON.stringify({ format: "arjun-church-service-plan", version: 1, plan: draft }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = draft.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".json";
    link.click(); URL.revokeObjectURL(url);
  }
  async function importPlan(file?: File) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as { format?: string; version?: number; plan?: ServicePlan };
      if (parsed.format !== "arjun-church-service-plan" || parsed.version !== 1 || !parsed.plan) throw new Error("Invalid format");
      const imported = { ...parsed.plan, id: uid() };
      await persist(imported);
    } catch { setStatus(t.importError); }
    finally { if (fileRef.current) fileRef.current.value = ""; }
  }

  return <section className="workspace service-planner">
    <div className="section-head">
      <div><p className="eyebrow">RUN OF SHOW · SERVICE TEMPLATES</p><h2>{t.title}</h2><p className="planner-subtitle">{t.subtitle}</p></div>
      {draft && <div className="progress"><strong>{totalMinutes} min</strong><span>{t.total}</span></div>}
    </div>
    <div className="planner-toolbar">
      <label>{t.plans}<select value={activeId} onChange={(event) => { const plan = plans.find((item) => item.id === event.target.value); if (plan) selectPlan(plan); }}>
        <option value="">—</option>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.title}</option>)}
      </select></label>
      <button className="primary-button" onClick={() => void createPlan()}>{t.create}</button>
      <button className="secondary-button" onClick={() => void addStarters()}>{t.starter}</button>
    </div>
    {!draft ? <p className="security-note">{t.noPlans}</p> : <>
      <div className="planner-fields">
        <label>{t.titleLabel}<input maxLength={120} value={draft.title} onChange={(event) => updateDraft({ title: event.target.value })} /></label>
        <label>{t.category}<select value={draft.category} onChange={(event) => updateDraft({ category: event.target.value as ServicePlanCategory })}>
          {Object.entries(t.categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label className="planner-description">{t.description}<textarea maxLength={1000} rows={2} value={draft.description} onChange={(event) => updateDraft({ description: event.target.value })} /></label>
      </div>
      <div className="planner-actions">
        <button className="primary-button" disabled={!draft.title.trim()} onClick={() => void persist(draft)}>{t.save}</button>
        <button className="secondary-button" onClick={exportPlan}>{t.export}</button>
        <button className="secondary-button" onClick={() => fileRef.current?.click()}>{t.import}</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(event) => void importPlan(event.target.files?.[0])} />
        <button className="secondary-button" onClick={() => window.print()}>{t.print}</button>
        <button className="danger-button" onClick={() => void deletePlan()}>{t.delete}</button>
      </div>
      <div className="service-cues-head"><h3>{t.timeline}</h3><button className="secondary-button" onClick={() => updateDraft({ items: [...draft.items, cue(locale === "te" ? "కొత్త అంశం" : "New item", "custom", 5)] })}>{t.addCue}</button></div>
      {draft.items.map((item, index) => {
        const time = timeline[index];
        return <article className="service-cue" key={item.id}>
          <div className="service-cue-top"><strong>{String(index + 1).padStart(2, "0")} · {item.title || t.item}</strong><span>{time?.startMinute ?? 0}–{time?.endMinute ?? 0} min</span></div>
          <div className="planner-fields cue-fields">
            <label>{t.item}<input maxLength={160} value={item.title} onChange={(event) => updateItem(item.id, { title: event.target.value })} /></label>
            <label>{t.kind}<select value={item.kind} onChange={(event) => updateItem(item.id, { kind: event.target.value as ServiceCueKind })}>{Object.entries(t.kinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label>{t.duration}<input type="number" min={1} max={600} value={item.durationMinutes} onChange={(event) => updateItem(item.id, { durationMinutes: Math.max(1, Math.min(600, Number(event.target.value) || 1)) })} /></label>
            <label>{t.owner}<input maxLength={120} value={item.owner} onChange={(event) => updateItem(item.id, { owner: event.target.value })} /></label>
            <label>{t.scene}<select value={item.sceneName} onChange={(event) => updateItem(item.id, { sceneName: event.target.value })}><option value="">—</option>{scenes.map((scene) => <option key={scene.sceneName} value={scene.sceneName}>{scene.sceneName}</option>)}</select></label>
            <label>{t.notes}<input maxLength={1000} value={item.notes} onChange={(event) => updateItem(item.id, { notes: event.target.value })} /></label>
          </div>
          <div className="cue-actions">
            <button className="text-button" disabled={index === 0} onClick={() => moveItem(index, -1)}>{t.moveUp}</button>
            <button className="text-button" disabled={index === draft.items.length - 1} onClick={() => moveItem(index, 1)}>{t.moveDown}</button>
            <button className="text-button" onClick={() => updateDraft({ items: draft.items.filter((entry) => entry.id !== item.id) })}>{t.remove}</button>
          </div>
        </article>;
      })}
      <div className="print-rundown">
        <h3>{draft.title} — {t.timeline}</h3>
        <p>{draft.description}</p>
        {timeline.map((item) => <p key={item.id}>{item.order}. {item.title} · {item.startMinute}–{item.endMinute} min · {item.owner || "—"} · {item.sceneName || "—"} · {item.notes}</p>)}
      </div>
    </>}
    {status && <p className="security-note" role="status">{status}</p>}
    <p className="security-note">{t.browserNote} Scene references are operator cues only; this planner does not trigger OBS actions or OpenLP slides automatically.</p>
    {plans.length === 0 && <p className="security-note">{t.noPlans}</p>}
  </section>;
}
