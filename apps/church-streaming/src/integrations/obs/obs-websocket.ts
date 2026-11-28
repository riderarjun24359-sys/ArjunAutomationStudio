export type ObsConnectionState = "disconnected" | "connecting" | "connected" | "error";

export interface ObsScene {
  sceneName: string;
  sceneUuid?: string;
}

export interface ObsRecordingStatus {
  outputActive: boolean;
  outputPaused?: boolean;
  outputTimecode?: string;
  outputDuration?: number;
  outputBytes?: number;
}

export interface ObsStreamStatus {
  outputActive: boolean;
  outputReconnecting?: boolean;
  outputTimecode?: string;
  outputDuration?: number;
  outputCongestion?: number;
  outputBytes?: number;
  outputSkippedFrames?: number;
  outputTotalFrames?: number;
}

type ObsMessage = {
  op: number;
  d: Record<string, unknown>;
};

type PendingRequest = {
  resolve: (data: Record<string, unknown>) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

function bytesToBase64(bytes: ArrayBuffer): string {
  const values = new Uint8Array(bytes);
  let binary = "";
  values.forEach((value) => { binary += String.fromCharCode(value); });
  return btoa(binary);
}

async function sha256Base64(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return bytesToBase64(digest);
}

function isLocalAddress(hostname: string): boolean {
  const host = hostname.toLowerCase().replace("[", "").replace("]", "");
  if (host === "localhost" || host === "::1") return true;

  // Accept only literal RFC1918 IPv4 addresses. Do not accept public DNS
  // names that merely begin with a private-address prefix.
  const parts = host.split(".");
  if (parts.length !== 4 || parts.some((part) =>
    part.length === 0 || [...part].some((char) => char < "0" || char > "9")
  )) return false;

  const octets = parts.map(Number);
  if (octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;

  const first = octets[0] ?? -1;
  const second = octets[1] ?? -1;
  return first === 10
    || (first === 172 && second >= 16 && second <= 31)
    || (first === 192 && second === 168)
    || first === 127;
}

export class ObsWebSocketClient {
  private socket: WebSocket | null = null;
  private pending = new Map<string, PendingRequest>();
  private listeners = new Set<(message: ObsMessage) => void>();
  private connectionListeners = new Set<(state: ObsConnectionState, error?: string) => void>();
  private connectionState: ObsConnectionState = "disconnected";
  private sequence = 0;
  private identified = false;

  get connected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN && this.identified;
  }

  get state(): ObsConnectionState { return this.connectionState; }

  onConnectionState(listener: (state: ObsConnectionState, error?: string) => void): () => void {
    this.connectionListeners.add(listener);
    listener(this.connectionState);
    return () => this.connectionListeners.delete(listener);
  }

  private setConnectionState(state: ObsConnectionState, error?: string): void {
    this.connectionState = state;
    this.connectionListeners.forEach((listener) => listener(state, error));
  }

  async connect(endpoint: string, password: string): Promise<void> {
    if (this.socket) this.disconnect();
    const url = new URL(endpoint);
    if (url.protocol !== "ws:") throw new Error("Use ws:// for a local OBS connection.");
    if (!isLocalAddress(url.hostname)) throw new Error("For safety, connect only to OBS on this computer or a private church network.");
    this.identified = false;
    this.setConnectionState("connecting");

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const finish = (error?: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (error) reject(error);
        else resolve();
      };
      const timer = setTimeout(() => {
        this.disconnect();
        finish(new Error("OBS connection timed out. Check OBS WebSocket settings and port."));
      }, 10000);

      try {
        this.socket = new WebSocket(url.toString());
      } catch (error) {
        finish(error instanceof Error ? error : new Error("Could not open WebSocket."));
        return;
      }

      const socket = this.socket;
      socket.onmessage = async (event: MessageEvent<string>) => {
        let message: ObsMessage;
        try { message = JSON.parse(event.data) as ObsMessage; }
        catch { return; }

        if (message.op === 0) {
          try {
            const hello = message.d;
            const authentication = hello.authentication as { salt: string; challenge: string } | undefined;
            let auth: string | undefined;
            if (authentication) {
              if (!password) throw new Error("OBS requires a WebSocket password.");
              const secret = await sha256Base64(password + authentication.salt);
              auth = await sha256Base64(secret + authentication.challenge);
            }
            socket.send(JSON.stringify({
              op: 1,
              d: { rpcVersion: 1, eventSubscriptions: 36, ...(auth ? { authentication: auth } : {}) },
            }));
          } catch (error) {
            this.disconnect();
            finish(error instanceof Error ? error : new Error("OBS authentication failed."));
          }
          return;
        }

        if (message.op === 2) {
          this.identified = true;
          this.setConnectionState("connected");
          finish();
          return;
        }

        if (message.op === 7) {
          const requestId = String(message.d.requestId ?? "");
          const pending = this.pending.get(requestId);
          if (!pending) return;
          clearTimeout(pending.timer);
          this.pending.delete(requestId);
          const status = message.d.requestStatus as { result?: boolean; comment?: string } | undefined;
          if (!status?.result) pending.reject(new Error(status?.comment ?? "OBS request failed."));
          else pending.resolve((message.d.responseData as Record<string, unknown> | undefined) ?? {});
          return;
        }

        if (message.op === 5) {
          this.listeners.forEach((listener) => listener(message));
        }
      };

      socket.onerror = () => {
        const error = new Error("Cannot reach OBS. Is OBS open and WebSocket enabled?");
        if (this.socket === socket) this.setConnectionState("error", error.message);
        finish(error);
      };
      socket.onclose = () => {
        if (this.socket !== socket) return;
        this.socket = null;
        this.identified = false;
        this.rejectAll(new Error("OBS disconnected."));
        const error = new Error("OBS closed the WebSocket connection.");
        this.setConnectionState("error", error.message);
        finish(error);
      };
    });
  }

  disconnect(): void {
    this.identified = false;
    const socket = this.socket;
    this.socket = null;
    this.setConnectionState("disconnected");
    if (socket && socket.readyState < WebSocket.CLOSING) socket.close();
    this.rejectAll(new Error("OBS connection closed."));
  }

  onEvent(listener: (message: ObsMessage) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async request<T = Record<string, unknown>>(
    requestType: string,
    requestData?: Record<string, unknown>,
  ): Promise<T> {
    if (!this.connected || !this.socket) throw new Error("OBS is not connected.");
    const requestId = `church-os-${++this.sequence}`;
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(requestId);
        reject(new Error(`OBS request timed out: ${requestType}`));
      }, 8000);
      this.pending.set(requestId, {
        resolve: (data) => resolve(data as T),
        reject,
        timer,
      });
      this.socket?.send(JSON.stringify({
        op: 6,
        d: { requestType, requestId, ...(requestData ? { requestData } : {}) },
      }));
    });
  }

  private rejectAll(error: Error): void {
    this.pending.forEach((pending) => {
      clearTimeout(pending.timer);
      pending.reject(error);
    });
    this.pending.clear();
  }
}
