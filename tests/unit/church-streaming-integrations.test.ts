import { describe, expect, it } from "vitest";
import { ObsWebSocketClient } from "../../apps/church-streaming/src/integrations/obs/obs-websocket";
import { OpenLpClient } from "../../apps/church-streaming/src/integrations/openlp/openlp-client";

import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { isTrustedIpcSender } = require("../../apps/church-streaming/electron/security.cjs") as {
  isTrustedIpcSender: (event: unknown, devUrl?: string) => boolean;
};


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


describe("Church Streaming OS desktop IPC security", () => {
  const sender = (url: string, isMainFrame = true) => {
    const mainFrame = { url: "file:///opt/church-streaming/dist/index.html" };
    return {
      sender: { mainFrame },
      senderFrame: isMainFrame ? { url, ...mainFrame } : { url },
    };
  };

  it("accepts only the packaged application main frame", () => {
    expect(isTrustedIpcSender(sender("file:///opt/church-streaming/dist/index.html"))).toBe(true);
    expect(isTrustedIpcSender(sender("file:///tmp/untrusted.html"))).toBe(false);
    expect(isTrustedIpcSender(sender("file:///opt/church-streaming/dist/index.html", false))).toBe(false);
  });

  it("accepts the explicitly configured loopback development origin only", () => {
    expect(isTrustedIpcSender(
      sender("http://127.0.0.1:5174/"),
      "http://127.0.0.1:5174"
    )).toBe(true);
    expect(isTrustedIpcSender(
      sender("http://evil.example/"),
      "http://127.0.0.1:5174"
    )).toBe(false);
    expect(isTrustedIpcSender(
      sender("https://127.0.0.1:5174/"),
      "http://127.0.0.1:5174"
    )).toBe(false);
  });

  it("rejects malformed or missing IPC sender metadata", () => {
    expect(isTrustedIpcSender(null)).toBe(false);
    expect(isTrustedIpcSender({ sender: {}, senderFrame: { url: "not a url" } })).toBe(false);
  });
});
