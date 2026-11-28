const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("churchOS", Object.freeze({
  platform: process.platform,
  getSystemDiagnostics: () => ipcRenderer.invoke("system:diagnostics"),
  exportSystemDiagnostics: () => ipcRenderer.invoke("system:export-diagnostics"),
  openLpRequest: (request) => ipcRenderer.invoke("openlp:request", request),
  listMedia: () => ipcRenderer.invoke("media-library:list"),
  importMedia: (metadata) => ipcRenderer.invoke("media-library:import", metadata),
  updateMedia: (id, metadata) => ipcRenderer.invoke("media-library:update", id, metadata),
  removeMedia: (id) => ipcRenderer.invoke("media-library:remove", id),
  listServicePlans: () => ipcRenderer.invoke("service-plans:list"),
  saveServicePlan: (plan) => ipcRenderer.invoke("service-plans:save", plan),
  deleteServicePlan: (id) => ipcRenderer.invoke("service-plans:delete", id),
  listSchedules: () => ipcRenderer.invoke("service-store:list-schedules"),
  saveSchedule: (schedule) => ipcRenderer.invoke("service-store:save-schedule", schedule),
  deleteSchedule: (id) => ipcRenderer.invoke("service-store:delete-schedule", id),
  listExecutions: () => ipcRenderer.invoke("service-store:list-executions"),
  appendExecution: (execution) => ipcRenderer.invoke("service-store:append-execution", execution),
  listAutomationClaims: () => ipcRenderer.invoke("service-store:list-automation-claims"),
  acknowledgeAutomationClaim: (executionId) => ipcRenderer.invoke("service-store:acknowledge-claim", executionId),
  rescheduleAutomationClaim: (executionId, newScheduleId, runAt) => ipcRenderer.invoke("service-store:reschedule-claim", executionId, newScheduleId, runAt),
  getAutomationStatus: () => ipcRenderer.invoke("automation:get-status"),
  listAutomationControlAudit: () => ipcRenderer.invoke("automation:list-control-audit"),
  setAutomationPaused: (paused) => ipcRenderer.invoke("automation:set-paused", paused),
  setAutomationArmed: (armed) => ipcRenderer.invoke("automation:set-armed", armed),
  updateAutomationRuntime: (runtime) => ipcRenderer.invoke("automation:update-runtime", runtime),
  onAutomationExecute: (callback) => {
    if (typeof callback !== "function") throw new TypeError("Automation event callback is required.");
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("automation:execute", listener);
    return () => ipcRenderer.removeListener("automation:execute", listener);
  },
  reportAutomationResult: (result) => ipcRenderer.send("automation:execution-result", result),
  saveSecret: (key, value) => ipcRenderer.invoke("credential-vault:save", key, value),
  getSecret: (key) => ipcRenderer.invoke("credential-vault:get", key),
  deleteSecret: (key) => ipcRenderer.invoke("credential-vault:delete", key),
}));
