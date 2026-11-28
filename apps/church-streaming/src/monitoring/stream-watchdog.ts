export interface StreamWatchdogSnapshot {
  outputActive: boolean;
  outputReconnecting?: boolean;
  outputCongestion?: number;
  outputSkippedFrames?: number;
  outputTotalFrames?: number;
}

export interface StreamWatchdogReport {
  level: "idle" | "healthy" | "warning" | "critical";
  alerts: string[];
  droppedPercent?: number;
  congestionPercent?: number;
}

/** Advisory-only stream watchdog. It never issues OBS control requests. */
export function analyzeStreamWatchdog(snapshot: StreamWatchdogSnapshot): StreamWatchdogReport {
  if (!snapshot.outputActive) return { level: "idle", alerts: [] };
  const alerts: string[] = [];
  const droppedPercent = Number.isFinite(snapshot.outputSkippedFrames)
    && Number.isFinite(snapshot.outputTotalFrames)
    && (snapshot.outputTotalFrames ?? 0) > 0
    ? Math.max(0, Math.min(100, (snapshot.outputSkippedFrames ?? 0) / (snapshot.outputTotalFrames ?? 1) * 100))
    : undefined;
  const congestionPercent = Number.isFinite(snapshot.outputCongestion)
    ? Math.max(0, Math.min(100, (snapshot.outputCongestion ?? 0) * 100))
    : undefined;

  if (snapshot.outputReconnecting) alerts.push("OBS is reconnecting the stream output.");
  if (congestionPercent !== undefined && congestionPercent >= 80) alerts.push("Stream output congestion is critically high.");
  else if (congestionPercent !== undefined && congestionPercent >= 50) alerts.push("Stream output congestion is elevated.");
  if (droppedPercent !== undefined && droppedPercent >= 5) alerts.push("More than 5% of output frames have been skipped.");
  else if (droppedPercent !== undefined && droppedPercent >= 1) alerts.push("Output frame skips have been detected.");

  const level = alerts.some((alert) => alert.includes("critically") || alert.includes("reconnecting") || alert.includes("More than"))
    ? "critical"
    : alerts.length ? "warning" : "healthy";
  return { level, alerts, droppedPercent, congestionPercent };
}
