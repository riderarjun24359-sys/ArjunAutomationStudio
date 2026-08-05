import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { bootStudioSession } from "./adapters/studio-session";
import { StudioHome } from "./screens/StudioHome";
import { CreatorHub } from "./screens/CreatorHub";
import { WorkspaceShell } from "./screens/WorkspaceShell";
import { PremiumTimeline } from "./screens/PremiumTimeline";
import { PremiumCanvas } from "./screens/PremiumCanvas";
import { PremiumMixer } from "./screens/PremiumMixer";
import { MarketplaceUI } from "./screens/MarketplaceUI";
import { PortfolioUI } from "./screens/PortfolioUI";
import { AnalyticsUI } from "./screens/AnalyticsUI";
import { SettingsUI } from "./screens/SettingsUI";

const NAV = [
  { to: "/", label: "Studio Home", end: true },
  { to: "/creator", label: "Creator Hub" },
  { to: "/workspace", label: "Workspace" },
  { to: "/workspace/timeline", label: "Timeline" },
  { to: "/workspace/canvas", label: "Canvas" },
  { to: "/workspace/mixer", label: "Mixer" },
  { to: "/marketplace", label: "Marketplace" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/analytics", label: "Analytics" },
  { to: "/settings", label: "Settings" },
] as const;

export function App() {
  const session = bootStudioSession();
  const loc = useLocation();
  const score = session.gateReport.score.score;

  return (
    <div className="app-shell">
      <header className="app-topbar" role="banner">
        <div className="brand">
          <div className="brand-mark">
            Arjun <span>Forge</span>
          </div>
          <div className="brand-sub">Automation Studio</div>
        </div>
        <div className="rail-strip" aria-label="Session status">
          <span className="chip">
            RC <strong>{session.facade.version}</strong>
          </span>
          <span className="chip">
            Gate <strong className={session.gateReport.ok ? "status-ok" : "status-warn"}>{score}/100</strong>
          </span>
          <span className="chip kbd-hint">⌘K command · / search</span>
        </div>
      </header>

      <nav className="app-nav" aria-label="Primary">
        <div className="nav-label">Navigate</div>
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={"end" in item ? item.end : false}
            className={({ isActive }) =>
              `nav-link${isActive ? " active" : ""}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <main className="app-main" id="main" key={loc.pathname} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<StudioHome />} />
          <Route path="/creator" element={<CreatorHub />} />
          <Route path="/creator/learn" element={<CreatorHub />} />
          <Route path="/workspace" element={<WorkspaceShell />} />
          <Route path="/workspace/timeline" element={<PremiumTimeline />} />
          <Route path="/workspace/canvas" element={<PremiumCanvas />} />
          <Route path="/workspace/mixer" element={<PremiumMixer />} />
          <Route path="/workspace/export" element={<WorkspaceShell />} />
          <Route path="/marketplace" element={<MarketplaceUI />} />
          <Route path="/marketplace/publish" element={<MarketplaceUI />} />
          <Route path="/portfolio" element={<PortfolioUI />} />
          <Route path="/analytics" element={<AnalyticsUI />} />
          <Route path="/settings" element={<SettingsUI />} />
          <Route path="/settings/enterprise" element={<SettingsUI />} />
        </Routes>
      </main>
    </div>
  );
}
