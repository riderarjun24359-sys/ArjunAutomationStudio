const { app, BrowserWindow, ipcMain, Menu, Tray, nativeImage } = require("electron");
const path = require("node:path");
const { isTrustedIpcSender, isTrustedNavigation } = require("./security.cjs");
const { ChurchServiceStore } = require("./service-store.cjs");
const { CredentialVault } = require("./credential-vault.cjs");
const { createSystemTray } = require("./tray.cjs");
let serviceStore;
let credentialVault;
let trayController;
let mainWindow;

const ALLOWED_PATHS = new Set([
  "/api/v2/core/system",
  "/api/v2/core/login",
  "/api/v2/service/items",
  "/api/v2/controller/live-items",
  "/api/v2/controller/progress",
  "/api/v2/service/progress",
  "/api/v2/service/show",
  "/api/v2/controller/show",
  "/api/v2/core/display",
]);
const ALLOWED_METHODS = new Set(["GET", "POST"]);

function isPrivateHost(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host === "localhost" || host === "::1") return true;
  const parts = host.split(".");
  if (parts.length !== 4 || parts.some((part) => !/^\d{1,3}$/.test(part))) return false;
  const octets = parts.map(Number);
  if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) return false;
  return octets[0] === 10 || octets[0] === 127
    || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31)
    || (octets[0] === 192 && octets[1] === 168);
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 960,
    minHeight: 680,
    backgroundColor: "#101b18",
    title: "Arjun Church Streaming OS",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });
  mainWindow = window;
  window.on("close", (event) => {
    if (trayController) trayController.handleWindowClose(event, window);
  });
  window.on("closed", () => { if (mainWindow === window) mainWindow = undefined; });
  const devUrl = process.env.CHURCH_STREAMING_DEV_URL;
  const packagedFilePath = path.join(__dirname, "..", "dist", "index.html");
  if (devUrl) window.loadURL(devUrl);
  else window.loadFile(packagedFilePath);
  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", (event, url) => {
    if (!isTrustedNavigation(url, devUrl, packagedFilePath)) event.preventDefault();
  });
  return window;
}

function assertTrustedApp(event) {
  if (!isTrustedIpcSender(event, process.env.CHURCH_STREAMING_DEV_URL, path.join(__dirname, "..", "dist", "index.html"))) {
    throw new Error("Local service storage rejected: untrusted application frame.");
  }
}

ipcMain.handle("service-store:list-schedules", (event) => {
  assertTrustedApp(event);
  return serviceStore.listSchedules();
});
ipcMain.handle("service-store:save-schedule", (event, schedule) => {
  assertTrustedApp(event);
  return serviceStore.saveSchedule(schedule);
});
ipcMain.handle("service-store:delete-schedule", (event, id) => {
  assertTrustedApp(event);
  return serviceStore.deleteSchedule(id);
});
ipcMain.handle("service-store:list-executions", (event) => {
  assertTrustedApp(event);
  return serviceStore.listExecutions();
});
ipcMain.handle("service-store:append-execution", (event, execution) => {
  assertTrustedApp(event);
  return serviceStore.appendExecution(execution);
});


ipcMain.handle("credential-vault:save", (event, key, value) => {
  assertTrustedApp(event);
  return credentialVault.saveSecret(key, value);
});
ipcMain.handle("credential-vault:get", (event, key) => {
  assertTrustedApp(event);
  return credentialVault.getSecret(key);
});
ipcMain.handle("credential-vault:delete", (event, key) => {
  assertTrustedApp(event);
  return credentialVault.deleteSecret(key);
});

ipcMain.handle("openlp:request", async (event, input) => {
  if (!isTrustedIpcSender(event, process.env.CHURCH_STREAMING_DEV_URL, path.join(__dirname, "..", "dist", "index.html"))) {
    throw new Error("OpenLP request rejected: untrusted application frame.");
  }
  if (!input || typeof input !== "object") throw new Error("Invalid OpenLP request.");
  const { endpoint, route, method = "GET", token, body } = input;
  if (typeof endpoint !== "string" || typeof route !== "string") throw new Error("OpenLP endpoint and route are required.");
  if (!ALLOWED_METHODS.has(method) || !ALLOWED_PATHS.has(route)) throw new Error("OpenLP API route or method is not permitted.");
  const url = new URL(endpoint);
  if (!["http:", "https:"].includes(url.protocol) || !isPrivateHost(url.hostname)) {
    throw new Error("OpenLP can only be reached on localhost or a private church LAN.");
  }
  if (url.username || url.password || url.search || url.hash || url.pathname !== "/" ) {
    throw new Error("Enter only the OpenLP server origin, without credentials, path, query, or fragment.");
  }
  const headers = { Accept: "application/json" };
  if (token && typeof token === "string") headers.Authorization = token;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const response = await fetch(new URL(route, url.origin), {
    method, headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`OpenLP API ${response.status}: ${text.slice(0, 240) || response.statusText}`);
  if (!text) return {};
  try { return JSON.parse(text); } catch { throw new Error("OpenLP returned an invalid JSON response."); }
});

app.whenReady().then(() => {
  serviceStore = new ChurchServiceStore(path.join(app.getPath("userData"), "church-streaming.sqlite"));
  credentialVault = new CredentialVault(path.join(app.getPath("userData"), "credentials.enc"), require("electron").safeStorage, process.platform);
  trayController = createSystemTray({ app, Menu, Tray, nativeImage, getWindow: () => mainWindow, platform: process.platform });
  createWindow();
  app.on("activate", () => {
    if (!mainWindow || mainWindow.isDestroyed()) createWindow();
    else trayController.showWindow();
  });
}).catch((error) => {
  console.error("Church Streaming OS startup failed:", error);
  app.quit();
});
app.on("before-quit", () => {
  if (trayController) trayController.setQuitting(true);
  if (serviceStore) serviceStore.close();
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
