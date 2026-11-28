import { afterEach, describe, expect, it, vi } from "vitest";
import { ObsWebSocketClient } from "../../apps/church-streaming/src/integrations/obs/obs-websocket";
import { OpenLpClient } from "../../apps/church-streaming/src/integrations/openlp/openlp-client";

import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { isTrustedIpcSender, isTrustedNavigation } = require("../../apps/church-streaming/electron/security.cjs") as {
  isTrustedIpcSender: (event: unknown, devUrl?: string, packagedFilePath?: string) => boolean;
  isTrustedNavigation: (url: string, devUrl?: string, packagedFilePath?: string) => boolean;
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
    const mainFrame = { url };
    return {
      sender: { mainFrame },
      senderFrame: isMainFrame ? mainFrame : { url },
    };
  };

  it("accepts only the packaged application main frame", () => {
    const packagedPath = path.resolve("church-streaming", "dist", "index.html");
    const packagedUrl = pathToFileURL(packagedPath).href;
    expect(isTrustedIpcSender(sender(packagedUrl), undefined, packagedPath)).toBe(true);
    expect(isTrustedIpcSender(sender(pathToFileURL(path.resolve("untrusted.html")).href), undefined, packagedPath)).toBe(false);
    expect(isTrustedIpcSender(sender(pathToFileURL(path.resolve("other", "dist", "index.html")).href), undefined, packagedPath)).toBe(false);
    expect(isTrustedIpcSender(sender(packagedUrl, false), undefined, packagedPath)).toBe(false);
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

  it("allows navigation only to the exact packaged entrypoint or configured dev origin", () => {
    const packagedPath = path.resolve("church-streaming", "dist", "index.html");
    const packagedUrl = pathToFileURL(packagedPath).href;
    expect(isTrustedNavigation(packagedUrl, undefined, packagedPath)).toBe(true);
    expect(isTrustedNavigation(pathToFileURL(path.resolve("other.html")).href, undefined, packagedPath)).toBe(false);
    expect(isTrustedNavigation(pathToFileURL(path.resolve("other", "dist", "index.html")).href, undefined, packagedPath)).toBe(false);
    expect(isTrustedNavigation("https://example.com", undefined, packagedPath)).toBe(false);
    expect(isTrustedNavigation("http://127.0.0.1:5174/", "http://127.0.0.1:5174")).toBe(true);
    expect(isTrustedNavigation("http://127.0.0.1:5175/", "http://127.0.0.1:5174")).toBe(false);
  });
  it("rejects malformed or missing IPC sender metadata", () => {
    expect(isTrustedIpcSender(null)).toBe(false);
    expect(isTrustedIpcSender({ sender: {}, senderFrame: { url: "not a url" } })).toBe(false);
  });
});

class FakeWebSocket {
  static OPEN = 1;
  static CLOSING = 2;
  static instances: FakeWebSocket[] = [];
  readyState = FakeWebSocket.OPEN;
  onmessage: ((event: MessageEvent<string>) => void | Promise<void>) | null = null;
  onerror: (() => void) | null = null;
  onclose: (() => void) | null = null;
  sent: Array<Record<string, unknown>> = [];
  constructor(public url: string) { FakeWebSocket.instances.push(this); }
  send(value: string) { this.sent.push(JSON.parse(value) as Record<string, unknown>); }
  async message(op: number, d: Record<string, unknown> = {}) {
    await this.onmessage?.({ data: JSON.stringify({ op, d }) } as MessageEvent<string>);
  }
  close() { this.readyState = FakeWebSocket.CLOSING; this.onclose?.(); }
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  FakeWebSocket.instances = [];
});

describe("OBS WebSocket protocol contract", () => {
  it("completes authenticated Hello → Identify → Identified and scene switching", async () => {
    vi.stubGlobal("WebSocket", FakeWebSocket);
    const client = new ObsWebSocketClient();
    const connecting = client.connect("ws://127.0.0.1:4455", "church-secret");
    const socket = FakeWebSocket.instances[0]!;
    await socket.message(0, { rpcVersion: 1, authentication: { salt: "salt", challenge: "challenge" } });
    const identify = socket.sent[0]!;
    expect(identify.op).toBe(1);
    expect((identify.d as Record<string, unknown>).eventSubscriptions).toBe(68);
    expect((identify.d as Record<string, unknown>).authentication).toEqual(expect.any(String));
    await socket.message(2, { negotiatedRpcVersion: 1 });
    await expect(connecting).resolves.toBeUndefined();
    expect(client.connected).toBe(true);
    const request = client.request("SetCurrentProgramScene", { sceneName: "Sermon" });
    const sent = socket.sent.at(-1)!;
    expect(sent.op).toBe(6);
    expect((sent.d as Record<string, unknown>).requestType).toBe("SetCurrentProgramScene");
    await socket.message(7, { requestId: (sent.d as Record<string, unknown>).requestId, requestStatus: { result: true }, responseData: {} });
    await expect(request).resolves.toEqual({});
    client.disconnect();
  });
  it("rejects an empty password when OBS requires authentication", async () => {
    vi.stubGlobal("WebSocket", FakeWebSocket);
    const client = new ObsWebSocketClient();
    const connecting = client.connect("ws://127.0.0.1:4455", "");
    await FakeWebSocket.instances[0]!.message(0, { authentication: { salt: "s", challenge: "c" } });
    await expect(connecting).rejects.toThrow(/requires a WebSocket password/i);
    expect(client.connected).toBe(false);
  });
  it("rejects OBS request errors and pending requests on disconnect", async () => {
    vi.stubGlobal("WebSocket", FakeWebSocket);
    const client = new ObsWebSocketClient();
    const connecting = client.connect("ws://127.0.0.1:4455", "");
    const socket = FakeWebSocket.instances[0]!;
    await socket.message(0, {});
    await socket.message(2, {});
    await connecting;
    const failed = client.request("SetCurrentProgramScene", { sceneName: "Missing" });
    const failedMessage = socket.sent.at(-1)!;
    await socket.message(7, { requestId: (failedMessage.d as Record<string, unknown>).requestId, requestStatus: { result: false, comment: "Scene not found" } });
    await expect(failed).rejects.toThrow("Scene not found");
    const pending = client.request("GetSceneList");
    socket.close();
    await expect(pending).rejects.toThrow(/disconnected|closed/i);
    expect(client.connected).toBe(false);
  });
});

describe("OpenLP API v2 contract", () => {
  it("uses the Electron IPC bridge for OpenLP login, reads and controls without browser fetch", async () => {
    const bridge = vi.fn(async (request: { route: string; method: string; token?: string }) => {
      if (request.route === "/api/v2/core/system") return { api_version: 2, login_required: true };
      if (request.route === "/api/v2/core/login") return { token: "bridge-session" };
      if (request.route === "/api/v2/service/items") return [{ id: "svc-1", title: "Sunday" }];
      if (request.route === "/api/v2/controller/live-items") return { slides: [{ title: "Welcome" }] };
      return {};
    });
    vi.stubGlobal("window", { churchOS: { openLpRequest: bridge } });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const client = new OpenLpClient();
    await client.connect("http://192.168.1.20:4316", "operator", "secret");
    await expect(client.getService()).resolves.toMatchObject([{ id: "svc-1" }]);
    await expect(client.getLiveItems()).resolves.toMatchObject({ slides: [{ title: "Welcome" }] });
    await client.nextSlide();
    expect(bridge).toHaveBeenCalledWith(expect.objectContaining({ endpoint: "http://192.168.1.20:4316", route: "/api/v2/core/login", method: "POST" }));
    expect(bridge).toHaveBeenCalledWith(expect.objectContaining({ route: "/api/v2/service/items", token: "bridge-session" }));
    expect(bridge).toHaveBeenCalledWith(expect.objectContaining({ route: "/api/v2/controller/progress", method: "POST", token: "bridge-session" }));
    expect(fetchMock).not.toHaveBeenCalled();
    client.disconnect();
  });

  it("rejects OpenLP DNS hostnames and malformed origins", async () => {
    const client = new OpenLpClient();
    await expect(client.connect("http://openlp.local:4316")).rejects.toThrow(/private church (network|LAN)/i);
    await expect(client.connect("http://192.168.1.20:4316/path")).rejects.toThrow();
    expect(client.connected).toBe(false);
  });
  it("logs in, attaches the token and reads services and live slides", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ api_version: 2, login_required: true }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ token: "session-token" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: "1", title: "Sunday Service", selected: true }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ slides: [{ title: "John 3:16", selected: true }] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const client = new OpenLpClient();
    await expect(client.connect("http://127.0.0.1:4316", "operator", "pass")).resolves.toMatchObject({ api_version: 2 });
    await expect(client.getService()).resolves.toHaveLength(1);
    await expect(client.getLiveItems()).resolves.toMatchObject({ slides: [{ title: "John 3:16" }] });
    expect(fetchMock.mock.calls[1]?.[0]).toBe("http://127.0.0.1:4316/api/v2/core/login");
    expect(fetchMock.mock.calls[2]?.[1]?.headers).toMatchObject({ Authorization: "session-token" });
    expect(fetchMock.mock.calls[1]?.[1]?.method).toBe("POST");
  });
  it("requires login credentials and clears connection state after failure", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ api_version: 2, login_required: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const client = new OpenLpClient();
    await expect(client.connect("http://127.0.0.1:4316")).rejects.toThrow(/username and password/i);
    expect(client.connected).toBe(false);
    expect(client.systemInfo).toBeNull();
  });
  it("accepts 204 control responses and rejects invalid slide indexes", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ api_version: 2, login_required: false }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    const client = new OpenLpClient();
    await client.connect("http://127.0.0.1:4316");
    await expect(client.nextSlide()).resolves.toBeUndefined();
    await expect(client.showSlide(-1)).rejects.toThrow(/non-negative integer/i);
    expect(fetchMock.mock.calls[1]?.[1]?.method).toBe("POST");
  });
  it("reports API errors and clears session state on disconnect", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ api_version: 2, login_required: false }), { status: 200 }))
      .mockResolvedValueOnce(new Response("service unavailable", { status: 503, statusText: "Unavailable" }));
    vi.stubGlobal("fetch", fetchMock);
    const client = new OpenLpClient();
    await client.connect("http://127.0.0.1:4316");
    await expect(client.getService()).rejects.toThrow(/503/);
    client.disconnect();
    expect(client.connected).toBe(false);
    expect(client.systemInfo).toBeNull();
  });
});