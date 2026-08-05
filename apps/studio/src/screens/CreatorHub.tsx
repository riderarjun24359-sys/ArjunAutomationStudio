import { Link } from "react-router-dom";

const MODULES = [
  { title: "Learning", body: "Pathways from first cut to delivery craft.", to: "/creator/learn" },
  { title: "Templates", body: "Start from editorial, audio, and design shells.", to: "/workspace" },
  { title: "Services", body: "Offer review, grade, or mix packages (simulated).", to: "/marketplace" },
  { title: "Plugins", body: "Governed extensions via Olympus plugin boundary.", to: "/settings" },
  { title: "Certifications", body: "Skill badges for creators and agency teams.", to: "/portfolio" },
] as const;

export function CreatorHub() {
  return (
    <div className="workbench">
      <header className="page-hero">
        <h1>Creator Hub</h1>
        <p>
          Learn and level up inside the same Forge that ships your work —
          templates, services, plugins, and certifications without a second app.
        </p>
      </header>

      <div className="grid-2">
        {MODULES.map((m) => (
          <Link key={m.title} to={m.to} className="panel" style={{ textDecoration: "none" }}>
            <div className="panel-head">
              <h2>{m.title}</h2>
            </div>
            <div className="panel-body">
              <p style={{ margin: 0, color: "var(--text-muted)" }}>{m.body}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
