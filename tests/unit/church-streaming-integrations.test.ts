import { describe, expect, it } from "vitest";
import { ObsWebSocketClient } from "../../apps/church-streaming/src/integrations/obs/obs-websocket";
import { OpenLpClient } from "../../apps/church-streaming/src/integrations/openlp/openlp-client";

describe("Church Streaming OS network safety", () => {
  it("rejects OBS endpoints outside localhost/private IPv4 networks", async () => {
    const client = new ObsWebSocketClient();
    await expect(client.connect("ws://8.8.8.8:4455", "password")).rejects.toThrow(/private church (network|LAN)/i);
    expect(client.state).toBe("disconnected");
  });

  it("rejects OBS secure or non-WebSocket protocols", async () => {
    const client = new ObsWebSocketClient();
    await expect(client.connect("wss://192.168.1.20:4455", "")).rejects.toThrow(/ws:\/\//i);
    await expect(client.connect("http://192.168.1.20:4455", "")).rejects.toThrow(/ws:\/\//i);
  });

  it("rejects malformed OBS endpoint URLs", async () => {
    const client = new ObsWebSocketClient();
    await expect(client.connect("not-a-url", "")).rejects.toThrow();
  });

  it("rejects OpenLP endpoints outside localhost/private church LANs", async () => {
    const client = new OpenLpClient();
    await expect(client.connect("http://8.8.8.8:4316")).rejects.toThrow(/private church (network|LAN)/i);
    expect(client.connected).toBe(false);
  });

  it("rejects unsupported OpenLP URL protocols", async () => {
    const client = new OpenLpClient();
    await expect(client.connect("ftp://192.168.1.20:4316")).rejects.toThrow(/HTTP or HTTPS/i);
  });

  it("clears OpenLP connection credentials and state on disconnect", () => {
    const client = new OpenLpClient();
    client.disconnect();
    expect(client.connected).toBe(false);
    expect(client.systemInfo).toBeNull();
  });
});
