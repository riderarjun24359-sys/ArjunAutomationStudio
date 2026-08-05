import { bootStudioSession } from "../adapters/studio-session";

export function PremiumCanvas() {
  const { design } = bootStudioSession();
  const sets = design.tokens.listSets();
  const breakpoints = design.responsive.listBreakpoints();
  const active = design.responsive.resolve(1280);

  return (
    <div className="workbench">
      <header className="page-hero">
        <h1>Premium Canvas</h1>
        <p>
          Design stage with artboard primacy — tokens and responsive breakpoints
          from the headless design pro layer.
        </p>
      </header>

      <div className="rail-strip">
        <span className="chip">
          Token sets <strong>{sets.length}</strong>
        </span>
        <span className="chip">
          Breakpoints <strong>{breakpoints.length}</strong>
        </span>
        <span className="chip">
          Active @1280 <strong>{active?.name ?? "—"}</strong>
        </span>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Infinite canvas</h2>
          <span className="kbd-hint">Smart guides on</span>
        </div>
        <div className="panel-body">
          <div className="canvas-stage">
            <div className="artboard">Brand Frame</div>
          </div>
        </div>
      </section>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head">
            <h2>Design tokens</h2>
          </div>
          <div className="panel-body">
            <ul className="list-plain">
              {sets.flatMap((s) =>
                s.tokens.map((t) => (
                  <li key={t.id}>
                    <span>
                      {s.name} / {t.name}
                    </span>
                    <span className="kbd-hint">{t.value}</span>
                  </li>
                )),
              )}
            </ul>
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>Responsive</h2>
          </div>
          <div className="panel-body">
            <ul className="list-plain">
              {breakpoints.map((b) => (
                <li key={b.id}>
                  <span>{b.name}</span>
                  <span className="kbd-hint">≥ {b.minWidth}px</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
