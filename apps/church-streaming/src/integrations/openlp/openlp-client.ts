export interface OpenLpSystemInfo {
  api_version: number;
  api_revision?: number;
  login_required: boolean;
  websocket_port?: number;
}
export interface OpenLpServiceItem {
  id: string;
  title: string;
  plugin?: string;
  selected?: boolean;
  is_valid?: boolean;
}
export interface OpenLpSlide {
  title?: string;
  text?: string;
  selected?: boolean;
}
export interface OpenLpLiveItems {
  item?: { id?: string; title?: string; slides?: OpenLpSlide[] };
  slides?: OpenLpSlide[];
}
function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host === "localhost" || host === "::1") return true;
  const p = host.split(".");
  if (p.length !== 4 || p.some((v) => !/^\d{1,3}$/.test(v))) return false;
  const n = p.map(Number);
  if (n.some((v) => v < 0 || v > 255)) return false;
  return n[0] === 10 || n[0] === 127 || (n[0] === 172 && n[1]! >= 16 && n[1]! <= 31) || (n[0] === 192 && n[1] === 168);
}
export class OpenLpClient {
  private base = "";
  private token = "";
  private info: OpenLpSystemInfo | null = null;
  get systemInfo() { return this.info; }
  get connected() { return Boolean(this.base && this.info); }
  async connect(endpoint: string, username = "", password = ""): Promise<OpenLpSystemInfo> {
    const url = new URL(endpoint.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("OpenLP URL must use HTTP or HTTPS.");
    if (!isPrivateHost(url.hostname)) throw new Error("For safety, connect only to OpenLP on this computer or a private church LAN.");
    if (url.username || url.password || url.search || url.hash || url.pathname !== "/") throw new Error("Enter only the OpenLP server origin, without credentials, path, query, or fragment.");
    this.disconnect();
    this.base = url.origin;
    try {
      const info = await this.request<OpenLpSystemInfo>("/api/v2/core/system", { method: "GET", auth: false });
      if (info.login_required) {
        if (!username || !password) throw new Error("OpenLP requires its Remote Interface username and password.");
        const login = await this.request<{ token: string }>("/api/v2/core/login", {
          method: "POST", body: { username, password }, auth: false,
        });
        if (!login.token) throw new Error("OpenLP login did not return an access token.");
        this.token = login.token;
      }
      this.info = info;
      return info;
    } catch (error) {
      this.disconnect();
      throw error;
    }
  }
  disconnect() { this.base = ""; this.token = ""; this.info = null; }
  getService() { return this.request<OpenLpServiceItem[]>("/api/v2/service/items"); }
  getLiveItems() { return this.request<OpenLpLiveItems>("/api/v2/controller/live-items"); }
  async nextSlide() { await this.request("/api/v2/controller/progress", { method: "POST", body: { action: "next" } }); }
  async previousSlide() { await this.request("/api/v2/controller/progress", { method: "POST", body: { action: "previous" } }); }
  async nextItem() { await this.request("/api/v2/service/progress", { method: "POST", body: { action: "next" } }); }
  async previousItem() { await this.request("/api/v2/service/progress", { method: "POST", body: { action: "previous" } }); }
  async showItem(id: string) { await this.request("/api/v2/service/show", { method: "POST", body: { id } }); }
  async showSlide(index: number) {
    if (!Number.isInteger(index) || index < 0) throw new Error("Slide index must be a non-negative integer.");
    await this.request("/api/v2/controller/show", { method: "POST", body: { id: index } });
  }
  async setDisplay(display: "blank" | "show" | "desktop" | "theme") {
    await this.request("/api/v2/core/display", { method: "POST", body: { display } });
  }
  private async request<T = Record<string, unknown>>(
    path: string,
    options: { method?: "GET" | "POST"; body?: unknown; auth?: boolean } = {},
  ): Promise<T> {
    if (!this.base) throw new Error("OpenLP is not connected.");
    if (typeof window !== "undefined" && window.churchOS?.openLpRequest) {
      return await window.churchOS.openLpRequest({
        endpoint: this.base, route: path, method: options.method ?? "GET",
        ...(options.body !== undefined ? { body: options.body } : {}),
        ...(options.auth !== false && this.token ? { token: this.token } : {}),
      }) as T;
    }
    const headers: Record<string, string> = { Accept: "application/json" };
    if (options.body !== undefined) headers["Content-Type"] = "application/json";
    if (options.auth !== false && this.token) headers.Authorization = this.token;
    const response = await fetch(this.base + path, {
      method: options.method ?? "GET", headers,
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
      cache: "no-store",
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`OpenLP API ${response.status}: ${detail.slice(0, 240) || response.statusText}`);
    }
    if (response.status === 204) return {} as T;
    return await response.json() as T;
  }
}
