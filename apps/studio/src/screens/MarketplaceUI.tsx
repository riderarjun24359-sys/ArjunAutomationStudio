export function MarketplaceUI() {
  const listings = [
    { title: "Editorial LUT Pack", price: "SIM $24", kind: "Asset" },
    { title: "Podcast Mix Template", price: "SIM $12", kind: "Template" },
    { title: "Brand Kit Starter", price: "SIM $18", kind: "Design" },
    { title: "Review Concierge", price: "SIM $90", kind: "Service" },
  ] as const;

  return (
    <div className="workbench">
      <header className="page-hero">
        <h1>Marketplace</h1>
        <p>
          Browse and publish catalog items with simulated commerce — no payment
          gateways. Entitlements stay logical in creator-economy.
        </p>
      </header>

      <div className="rail-strip">
        <span className="chip">
          Commerce <strong className="status-ok">simulated</strong>
        </span>
        <span className="chip">
          Gateways <strong className="status-ok">absent</strong>
        </span>
      </div>

      <div className="grid-2">
        {listings.map((l) => (
          <article key={l.title} className="panel">
            <div className="panel-head">
              <h2>{l.kind}</h2>
              <span className="kbd-hint">{l.price}</span>
            </div>
            <div className="panel-body">
              <p style={{ margin: 0, color: "var(--text-strong)", fontWeight: 600 }}>
                {l.title}
              </p>
              <button type="button" className="btn btn-primary" style={{ marginTop: 14 }}>
                Simulate purchase
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
