const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("churchOS", Object.freeze({
  platform: process.platform,
  openLpRequest: (request) => ipcRenderer.invoke("openlp:request", request),
}));
