import { Component, type ErrorInfo, type ReactNode } from "react";
import type { ErrorRecoverySpec } from "@domain/creator-experience/index.js";
import { bootStudioSession } from "../adapters/studio-session";

interface ErrorBoundaryProps {
  readonly scope: string;
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly spec: ErrorRecoverySpec | null;
  readonly detail: string;
}

/**
 * Recovery UX sourced from Creator Experience — the copy and recovery actions
 * come from the headless catalog, not from strings invented in the view.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  override state: ErrorBoundaryState = { spec: null, detail: "" };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const session = bootStudioSession();
    return {
      spec: session.creatorExperience.errorRecovery.forCode("unknown"),
      detail: error instanceof Error ? error.message : String(error),
    };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    const session = bootStudioSession();
    session.shell.notifications.notify({
      title: `${this.props.scope} stopped responding`,
      body: error.message,
      level: "error",
      source: `forge.${this.props.scope}`,
    });
    session.shell.activity.record({
      kind: "system",
      summary: `Recovered ${this.props.scope} after an error`,
      details: {
        message: error.message,
        componentStack: info.componentStack ?? "unavailable",
      },
    });
  }

  private readonly retry = (): void => {
    const session = bootStudioSession();
    session.creatorExperience.errorRecovery.recover("unknown");
    this.setState({ spec: null, detail: "" });
  };

  override render(): ReactNode {
    const { spec, detail } = this.state;
    if (!spec) {
      return this.props.children;
    }

    return (
      <section className="panel panel-danger" role="alert">
        <div className="panel-head">
          <h2>{this.props.scope} needs a retry</h2>
        </div>
        <div className="panel-body">
          <p>{spec.userMessage}</p>
          <p className="detail-line">{detail}</p>
          <div className="button-row">
            <button type="button" className="btn btn-primary" onClick={this.retry}>
              {spec.recoveryActions[0] ?? "Retry"}
            </button>
            {spec.recoveryActions.slice(1).map((action) => (
              <button
                key={action}
                type="button"
                className="btn btn-ghost"
                onClick={this.retry}
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }
}
