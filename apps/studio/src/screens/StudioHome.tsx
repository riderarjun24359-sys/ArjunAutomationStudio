import { Link } from "react-router-dom";
import { bootStudioSession } from "../adapters/studio-session";

export function StudioHome() {
  const { vision, facade, gateReport } = bootStudioSession();
  const nodes = vision.nodes();

  return (
    <div className="workbench">
      <header className="page-hero">
        <h1>Arjun Forge</h1>
        <p>
          One connected studio — learn, create, collaborate, deliver, publish,
          build portfolio, sell, and grow without leaving the workbench.
        </p>
      </header>

      <div className="rail-strip">
        <span className="chip">
          Surfaces <strong>{facade.surfaces().length}</strong>
        </span>
        <span className="chip">
          Programs <strong>{gateReport.programs.filter((p) => p.ok).length}/5</strong>
        </span>
        <span className="chip">
          Payments <strong className="status-ok">simulated only</strong>
        </span>
      </div>

      <section className="panel" aria-labelledby="vision-heading">
        <div className="panel-head">
          <h2 id="vision-heading">Vision flow</h2>
          <Link className="btn btn-primary" to="/workspace">
            Open workspace
          </Link>
        </div>
        <div className="panel-body">
          <div className="vision-flow">
            {nodes.map((n, i) => (
              <Link key={n.stage} className="vision-step" to={n.route}>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span>{n.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="grid-3">
        <div className="metric">
          <div className="label">Recent project</div>
          <div className="value">Forge Reel 01</div>
        </div>
        <div className="metric">
          <div className="label">Readiness</div>
          <div className="value">{gateReport.score.score}/100</div>
        </div>
        <div className="metric">
          <div className="label">Identity</div>
          <div className="value" style={{ fontFamily: "var(--font-rail)", fontSize: 14 }}>
            Signal Ember
          </div>
        </div>
      </div>
    </div>
  );
}
