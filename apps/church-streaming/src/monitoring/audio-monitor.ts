export type ObsAudioPeak = { inputName: string; peakDbfs: number };

export function parseObsAudioPeaks(payload: unknown): ObsAudioPeak[] {
  if (!payload || typeof payload !== "object") return [];
  const inputs = (payload as { inputs?: unknown }).inputs;
  if (!Array.isArray(inputs)) return [];
  const peaks: ObsAudioPeak[] = [];
  for (const entry of inputs) {
    if (!entry || typeof entry !== "object") continue;
    const input = entry as { inputName?: unknown; inputLevelsDb?: unknown };
    if (typeof input.inputName !== "string" || !input.inputName.trim() || !Array.isArray(input.inputLevelsDb)) continue;
    const peakChannel = input.inputLevelsDb[0];
    if (!Array.isArray(peakChannel)) continue;
    const valid = peakChannel.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
    if (!valid.length) continue;
    peaks.push({ inputName: input.inputName, peakDbfs: Math.max(...valid) });
  }
  return peaks.sort((a, b) => b.peakDbfs - a.peakDbfs);
}

export function audioPeakStatus(peakDbfs: number): "clipping-risk" | "hot" | "normal" | "quiet" {
  if (!Number.isFinite(peakDbfs)) return "quiet";
  if (peakDbfs >= -1) return "clipping-risk";
  if (peakDbfs >= -6) return "hot";
  if (peakDbfs <= -60) return "quiet";
  return "normal";
}
