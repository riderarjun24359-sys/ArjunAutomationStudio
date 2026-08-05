import { bootStudioSession } from "../adapters/studio-session";

export function SettingsUI() {
  const { enterprise, gateReport } = bootStudioSession();
  const orgs = enterprise.orgs.listOrgs();
  const decision = enterprise.permissions.decide(
    "user-editor",
    "project:*",
    "edit",
  );

  return (
    <div className="workbench">
      <header className="page-hero">
        <h1>Settings</h1>
        <p>
          Preferences, enterprise organization, advanced permissions, and launch
          gates — composed on collaboration + V1 production readiness.
        </p>
      </header>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head">
            <h2>Organization</h2>
          </div>
          <div className="panel-body">
            <ul className="list-plain">
              {orgs.map((o) => (
                <li key={o.id}>
                  <span>{o.name}</span>
                  <span className="kbd-hint">/{o.slug}</span>
                </li>
              ))}
              {orgs.flatMap((o) =>
                enterprise.orgs.listDepartments(o.id).map((d) => (
                  <li key={d.id}>
                    <span>Dept · {d.name}</span>
                    <span className="kbd-hint">{o.slug}</span>
                  </li>
                )),
              )}
            </ul>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Advanced permissions</h2>
          </div>
          <div className="panel-body">
            <div className="metric">
              <div className="label">user-editor · project:* · edit</div>
              <div className={`value ${decision.allowed ? "status-ok" : "status-warn"}`}>
                {decision.allowed ? "ALLOW" : "DENY"}
              </div>
            </div>
            <p className="kbd-hint" style={{ marginTop: 12 }}>
              {decision.reason}
            </p>
          </div>
        </section>
      </div>

      <section className="panel" style={{ marginTop: 16 }}>
        <div className="panel-head">
          <h2>Program gates</h2>
        </div>
        <div className="panel-body">
          <ul className="list-plain">
            {gateReport.programs.map((p) => (
              <li key={p.program}>
                <span>
                  Program {p.program} — {p.summary}
                </span>
                <span className={p.ok ? "status-ok" : "status-warn"}>
                  {p.ok ? "OK" : "GAP"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
