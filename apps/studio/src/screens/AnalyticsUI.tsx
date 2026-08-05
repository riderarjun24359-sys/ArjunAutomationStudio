export function AnalyticsUI() {
  return (
    <div className="workbench">
      <header className="page-hero">
        <h1>Analytics</h1>
        <p>
          Growth signals from simulated sales and delivery cadence — useful for
          creators without inventing vanity dashboards.
        </p>
      </header>

      <div className="grid-3">
        <div className="metric">
          <div className="label">Simulated revenue</div>
          <div className="value">$1,240</div>
        </div>
        <div className="metric">
          <div className="label">Deliveries (30d)</div>
          <div className="value">18</div>
        </div>
        <div className="metric">
          <div className="label">Portfolio views</div>
          <div className="value">4.2k</div>
        </div>
      </div>

      <section className="panel" style={{ marginTop: 16 }}>
        <div className="panel-head">
          <h2>Grow cues</h2>
        </div>
        <div className="panel-body">
          <ul className="list-plain">
            <li>
              <span>Publish LUT pack follow-up</span>
              <span className="kbd-hint">Marketplace</span>
            </li>
            <li>
              <span>Offer review service this week</span>
              <span className="kbd-hint">Services</span>
            </li>
            <li>
              <span>Complete certification path</span>
              <span className="kbd-hint">Creator Hub</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
