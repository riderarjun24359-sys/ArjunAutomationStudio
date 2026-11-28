export const DISK_SPACE_WARNING_BYTES = 5 * 1024 * 1024 * 1024;
export const DISK_SPACE_CRITICAL_BYTES = 1 * 1024 * 1024 * 1024;

export interface PreLiveReadinessSnapshot {
  obsConnected: boolean;
  sceneCount: number;
  selectedScene: string;
  audioMeterCount: number;
  streamReconnecting: boolean;
  openlpConnected: boolean;
  openlpServiceItemCount: number;
  diskAvailable: boolean;
  diskFreeBytes: number | null;
}

export interface ReadinessCheck {
  id: string;
  status: "pass" | "warning" | "blocked";
  detail: string;
}

/** Evaluates observable local state only; it never controls OBS or OpenLP. */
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
    {
      id: "openlp",
      status: snapshot.openlpConnected ? "pass" : "warning",
      detail: snapshot.openlpConnected ? "OpenLP API connection is active." : "OpenLP is not connected; verify it manually if this service uses OpenLP.",
    },
    {
      id: "openlp-service",
      status: !snapshot.openlpConnected ? "warning" : snapshot.openlpServiceItemCount > 0 ? "pass" : "warning",
      detail: !snapshot.openlpConnected ? "OpenLP service contents cannot be checked until it connects." : snapshot.openlpServiceItemCount > 0 ? `${snapshot.openlpServiceItemCount} service item(s) loaded.` : "OpenLP is connected but no service items are loaded.",
    },
    {
      id: "disk-space",
      status: !snapshot.diskAvailable || snapshot.diskFreeBytes === null ? "warning"
        : snapshot.diskFreeBytes < DISK_SPACE_CRITICAL_BYTES ? "blocked"
        : snapshot.diskFreeBytes < DISK_SPACE_WARNING_BYTES ? "warning" : "pass",
      detail: !snapshot.diskAvailable || snapshot.diskFreeBytes === null ? "Disk capacity is unavailable; check free space in the operating system."
        : snapshot.diskFreeBytes < DISK_SPACE_CRITICAL_BYTES ? "Less than 1 GiB is free on the app-data volume; free space before recording."
        : snapshot.diskFreeBytes < DISK_SPACE_WARNING_BYTES ? "Less than 5 GiB is free on the app-data volume; check recording and media storage."
        : "At least 5 GiB is free on the app-data volume.",
    },
  ];
  const level = checks.some((check) => check.status === "blocked")
    ? "blocked"
    : checks.some((check) => check.status === "warning") ? "attention" : "ready";
  return { level, checks };
}
