export interface PreLiveReadinessSnapshot {
  obsConnected: boolean;
  sceneCount: number;
  selectedScene: string;
  audioMeterCount: number;
  streamReconnecting: boolean;
}

export interface ReadinessCheck {
  id: string;
  status: "pass" | "warning" | "blocked";
  detail: string;
}

/** Evaluates only facts currently observable from this app; it never controls OBS. */
export function evaluatePreLiveReadiness(snapshot: PreLiveReadinessSnapshot): {
  level: "ready" | "attention" | "blocked";
  checks: ReadinessCheck[];
} {
  const checks: ReadinessCheck[] = [
    {
      id: "obs",
      status: snapshot.obsConnected ? "pass" : "blocked",
      detail: snapshot.obsConnected ? "Authenticated OBS WebSocket connection is active." : "OBS is not connected; connect before operating the stream.",
    },
    {
      id: "scenes",
      status: !snapshot.obsConnected ? "blocked" : snapshot.sceneCount > 0 ? "pass" : "blocked",
      detail: !snapshot.obsConnected ? "Scene list cannot be checked until OBS connects." : snapshot.sceneCount > 0 ? `${snapshot.sceneCount} OBS scene(s) detected.` : "OBS returned no scenes; create or enable a scene collection.",
    },
    {
      id: "program-scene",
      status: !snapshot.obsConnected ? "blocked" : snapshot.selectedScene.trim() ? "pass" : "warning",
      detail: !snapshot.obsConnected ? "Program scene cannot be checked until OBS connects." : snapshot.selectedScene.trim() ? `Current program scene: ${snapshot.selectedScene}.` : "No current program scene is selected.",
    },
    {
      id: "audio-meters",
      status: snapshot.audioMeterCount > 0 ? "pass" : "warning",
      detail: snapshot.audioMeterCount > 0 ? `${snapshot.audioMeterCount} OBS audio input meter(s) reported.` : "No OBS audio meter events received yet; verify physical mixer/microphone signal manually.",
    },
    {
      id: "stream-output",
      status: snapshot.streamReconnecting ? "blocked" : "pass",
      detail: snapshot.streamReconnecting ? "OBS reports an output reconnect in progress." : "No OBS output reconnect is currently reported.",
    },
  ];
  const level = checks.some((check) => check.status === "blocked")
    ? "blocked"
    : checks.some((check) => check.status === "warning") ? "attention" : "ready";
  return { level, checks };
}
