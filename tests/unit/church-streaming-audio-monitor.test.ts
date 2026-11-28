import { describe, expect, it } from "vitest";
import { audioPeakStatus, parseObsAudioPeaks } from "../../apps/church-streaming/src/monitoring/audio-monitor";

describe("OBS audio peak monitoring", () => {
  it("parses peak dBFS values and sorts the hottest source first", () => {
    const peaks = parseObsAudioPeaks({
      inputs: [
        { inputName: "Worship Mic", inputLevelsDb: [[-12.5, -10.2], [-24, -21]] },
        { inputName: "Keyboard", inputLevelsDb: [[-3.2, -4.1], [-18, -19]] },
        { inputName: "Invalid", inputLevelsDb: [["loud"]] },
      ],
    });
    expect(peaks).toEqual([
      { inputName: "Keyboard", peakDbfs: -3.2 },
      { inputName: "Worship Mic", peakDbfs: -10.2 },
    ]);
  });

  it("classifies clipping risk, hot, normal and quiet levels", () => {
    expect(audioPeakStatus(-0.5)).toBe("clipping-risk");
    expect(audioPeakStatus(-4)).toBe("hot");
    expect(audioPeakStatus(-18)).toBe("normal");
    expect(audioPeakStatus(-65)).toBe("quiet");
  });

  it("rejects malformed event payloads without throwing", () => {
    expect(parseObsAudioPeaks(null)).toEqual([]);
    expect(parseObsAudioPeaks({ inputs: "not-an-array" })).toEqual([]);
    expect(parseObsAudioPeaks({ inputs: [{ inputName: "Mic", inputLevelsDb: [[null, "x"]] }] })).toEqual([]);
  });
});
