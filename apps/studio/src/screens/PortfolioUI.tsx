export function PortfolioUI() {
  const pieces = [
    { title: "Forge Reel 01", medium: "Video", status: "Published" },
    { title: "Brand Frame System", medium: "Design", status: "Featured" },
    { title: "Podcast Master Chain", medium: "Audio", status: "Public" },
  ] as const;

  return (
    <div className="workbench">
      <header className="page-hero">
        <h1>Portfolio</h1>
        <p>
          Build a public creator presence from work already in the Forge —
          publish once, surface in marketplace discovery.
        </p>
      </header>

      <section className="panel">
        <div className="panel-head">
          <h2>Public pieces</h2>
          <button type="button" className="btn btn-ghost">
            Share link
          </button>
        </div>
        <div className="panel-body">
          <ul className="list-plain">
            {pieces.map((p) => (
              <li key={p.title}>
                <span>
                  {p.title}{" "}
                  <span className="kbd-hint">· {p.medium}</span>
                </span>
                <span className="status-ok">{p.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
