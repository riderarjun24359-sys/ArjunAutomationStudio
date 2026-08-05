import { Link } from "react-router-dom";

export function WorkspaceShell() {
  return (
    <div className="workbench">
      <header className="page-hero">
        <h1>Workspace Shell</h1>
        <p>
          Shared Forge chrome for Video, Audio, and Design — rails stay quiet so
          the timeline, canvas, and mixer can lead.
        </p>
      </header>

      <div className="grid-3">
        <Link to="/workspace/timeline" className="panel">
          <div className="panel-head">
            <h2>Video</h2>
          </div>
          <div className="panel-body">
            <p style={{ margin: 0, color: "var(--text-muted)" }}>
              Premium timeline with color, scopes, multicam, and batch render.
            </p>
            <p className="kbd-hint" style={{ marginTop: 12 }}>
              V · timeline focus
            </p>
          </div>
        </Link>
        <Link to="/workspace/mixer" className="panel">
          <div className="panel-head">
            <h2>Audio</h2>
          </div>
          <div className="panel-body">
            <p style={{ margin: 0, color: "var(--text-muted)" }}>
              Advanced mixer, automation curves, restoration, mastering.
            </p>
            <p className="kbd-hint" style={{ marginTop: 12 }}>
              A · mixer focus
            </p>
          </div>
        </Link>
        <Link to="/workspace/canvas" className="panel">
          <div className="panel-head">
            <h2>Design</h2>
          </div>
          <div className="panel-body">
            <p style={{ margin: 0, color: "var(--text-muted)" }}>
              Vector craft, tokens, responsive layouts, smart guides.
            </p>
            <p className="kbd-hint" style={{ marginTop: 12 }}>
              D · canvas focus
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
