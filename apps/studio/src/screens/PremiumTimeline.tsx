import { bootStudioSession } from "../adapters/studio-session";

export function PremiumTimeline() {
  const { video } = bootStudioSession();
  const nodes = video.color.listNodes();
  const scope = video.scopes.latest("waveform");
  const jobs = video.render.list();
  const opacity = video.keys.sample(
    video.keys.listTracks("clip-demo")[0]?.id ?? "",
    12,
  );

  return (
    <div className="workbench">
      <header className="page-hero">
        <h1>Premium Timeline</h1>
        <p>
          Content-first video workbench — grade nodes, scopes, keyframes, and
          batch render wired to headless Program B engines.
        </p>
      </header>

      <div className="rail-strip">
        <span className="chip">
          Color nodes <strong>{nodes.length}</strong>
        </span>
        <span className="chip">
          Scope peak <strong>{scope ? scope.peak.toFixed(2) : "—"}</strong>
        </span>
        <span className="chip">
          Opacity @12 <strong>{opacity?.toFixed?.(2) ?? "—"}</strong>
        </span>
        <span className="chip">
          Render queue <strong>{jobs.length}</strong>
        </span>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Sequence · Forge Reel 01</h2>
          <span className="kbd-hint">00:00:12:08</span>
        </div>
        <div className="panel-body">
          <div className="timeline-stage" role="img" aria-label="Timeline tracks">
            <div className="timeline-track" style={{ top: 28, width: "58%" }}>
              V1 · A-cam master
            </div>
            <div
              className="timeline-track"
              style={{
                top: 76,
                width: "42%",
                left: 80,
                background:
                  "color-mix(in srgb, var(--adl-ember-500) 22%, var(--adl-rail-3))",
              }}
            >
              V2 · B-roll
            </div>
            <div
              className="timeline-track"
              style={{
                top: 124,
                width: "70%",
                background:
                  "color-mix(in srgb, var(--adl-jade-500) 22%, var(--adl-rail-3))",
              }}
            >
              A1 · VO
            </div>
            <div className="playhead" style={{ left: "36%" }} />
          </div>
        </div>
      </section>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head">
            <h2>Color workflow</h2>
          </div>
          <div className="panel-body">
            <ul className="list-plain">
              {nodes.map((n) => (
                <li key={n.id}>
                  <span>{n.name}</span>
                  <span className="kbd-hint">{n.enabled ? "enabled" : "bypassed"}</span>
                </li>
              ))}
              {video.color.listLuts().map((l) => (
                <li key={l.id}>
                  <span>LUT · {l.name}</span>
                  <span className="kbd-hint">{l.inputSpace}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>Batch render</h2>
          </div>
          <div className="panel-body">
            <ul className="list-plain">
              {jobs.map((j) => (
                <li key={j.id}>
                  <span>
                    {j.sequenceId} · {j.presetId}
                  </span>
                  <span className="kbd-hint">{j.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
