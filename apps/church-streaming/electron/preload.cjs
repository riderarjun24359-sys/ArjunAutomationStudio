const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("churchOS", Object.freeze({
  platform: process.platform,
  openLpRequest: (request) => ipcRenderer.invoke("openlp:request", request),
  listSchedules: () => ipcRenderer.invoke("service-store:list-schedules"),
  saveSchedule: (schedule) => ipcRenderer.invoke("service-store:save-schedule", schedule),
  deleteSchedule: (id) => ipcRenderer.invoke("service-store:delete-schedule", id),
  listExecutions: () => ipcRenderer.invoke("service-store:list-executions"),
  appendExecution: (execution) => ipcRenderer.invoke("service-store:append-execution", execution),
}));
