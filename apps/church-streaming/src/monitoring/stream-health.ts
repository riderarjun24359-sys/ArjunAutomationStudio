export interface ObsStatsSnapshot {
  activeFps?: number;
  averageFrameRenderTime?: number;
  cpuUsage?: number;
  memoryUsage?: number;
  outputSkippedFrames?: number;
  outputTotalFrames?: number;
  renderSkippedFrames?: number;
  renderTotalFrames?: number;
}

export interface StreamHealthReport {
  level: "healthy" | "warning" | "critical" | "unknown";
  score: number | null;
  issues: string[];
  metrics: {
    fps?: number;
    cpuPercent?: number;
    memoryMb?: number;
    outputDroppedPercent?: number;
    renderSkippedPercent?: number;
    averageRenderMs?: number;
  };
}

function ratioPercent(skipped?: number, total?: number): number | undefined {
  if (skipped === undefined || total === undefined || total <= 0) return undefined;
  return Math.max(0, Math.min(100, skipped / total * 100));
}

export function analyzeObsStats(stats: ObsStatsSnapshot | null): StreamHealthReport {
  if (!stats) return { level: "unknown", score: null, issues: ["OBS statistics are not available."], metrics: {} };
  const metrics = {
    fps: Number.isFinite(stats.activeFps) ? stats.activeFps : undefined,
    cpuPercent: Number.isFinite(stats.cpuUsage) ? stats.cpuUsage : undefined,
    memoryMb: Number.isFinite(stats.memoryUsage) ? stats.memoryUsage : undefined,
    outputDroppedPercent: ratioPercent(stats.outputSkippedFrames, stats.outputTotalFrames),
    renderSkippedPercent: ratioPercent(stats.renderSkippedFrames, stats.renderTotalFrames),
    averageRenderMs: Number.isFinite(stats.averageFrameRenderTime) ? stats.averageFrameRenderTime : undefined,
  };
  const issues: string[] = [];
  let score = 100;
  if (metrics.cpuPercent !== undefined && metrics.cpuPercent >= 90) { issues.push("OBS CPU usage is critically high."); score -= 40; }
  else if (metrics.cpuPercent !== undefined && metrics.cpuPercent >= 75) { issues.push("OBS CPU usage is high."); score -= 20; }
  if (metrics.outputDroppedPercent !== undefined && metrics.outputDroppedPercent >= 5) { issues.push("Stream output is dropping frames."); score -= 35; }
  else if (metrics.outputDroppedPercent !== undefined && metrics.outputDroppedPercent >= 1) { issues.push("Some stream output frames are being dropped."); score -= 15; }
  if (metrics.renderSkippedPercent !== undefined && metrics.renderSkippedPercent >= 5) { issues.push("Rendering is skipping frames."); score -= 25; }
  else if (metrics.renderSkippedPercent !== undefined && metrics.renderSkippedPercent >= 1) { issues.push("Some rendering frames are being skipped."); score -= 10; }
  if (metrics.fps !== undefined && metrics.fps < 20) { issues.push("Active frame rate is below 20 FPS."); score -= 20; }
  if (metrics.averageRenderMs !== undefined && metrics.averageRenderMs > 30) { issues.push("Average frame render time is high."); score -= 15; }
  score = Math.max(0, score);
  const level = score < 50 ? "critical" : score < 85 ? "warning" : "healthy";
  if (!issues.length) issues.push("No threshold alerts in the latest OBS statistics.");
  return { level, score, issues, metrics };
}

export function estimateAverageBitrateKbps(outputBytes?: number, outputDurationSeconds?: number): number | undefined {
  if (!Number.isFinite(outputBytes) || !Number.isFinite(outputDurationSeconds)
    || outputBytes === undefined || outputDurationSeconds === undefined
    || outputBytes < 0 || outputDurationSeconds <= 0) return undefined;
  const bitrate = outputBytes * 8 / outputDurationSeconds / 1000;
  return Number.isFinite(bitrate) ? bitrate : undefined;
}
