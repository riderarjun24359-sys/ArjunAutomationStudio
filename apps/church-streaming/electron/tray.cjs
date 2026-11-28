const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="#ffffff" d="M16 2 3 11v18h26V11L16 2Zm-2 25v-8h4v8h-4Zm-7 0V13l9-6 9 6v14h-5v-10H12v10H7Z"/><path fill="#ffffff" d="M14 11h4v4h-4z"/></svg>`;

function createSystemTray({ app, Menu, Tray, nativeImage, getWindow, platform = process.platform }) {
  const encodedIcon = Buffer.from(ICON_SVG).toString("base64");
  const icon = nativeImage.createFromDataURL(`data:image/svg+xml;base64,${encodedIcon}`);
  if (platform === "darwin" && typeof icon.setTemplateImage === "function") {
    icon.setTemplateImage(true);
  }

  const tray = new Tray(icon);
  tray.setToolTip("Arjun Church Streaming OS");
  let quitting = false;

  function showWindow() {
    const window = getWindow();
    if (!window || window.isDestroyed?.()) return;
    if (window.isMinimized()) window.restore();
    if (!window.isVisible()) window.show();
    window.focus();
  }

  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "Open Arjun Church Streaming OS", click: showWindow },
    { type: "separator" },
    { label: "Quit", click: () => app.quit() },
  ]));
  tray.on("click", showWindow);
  if (platform === "win32") tray.on("double-click", showWindow);

  return Object.freeze({
    showWindow,
    isQuitting: () => quitting,
    setQuitting(value) {
      quitting = value === true;
      if (quitting) tray.destroy();
    },
    handleWindowClose(event, window) {
      if (quitting || window.isDestroyed?.()) return;
      event.preventDefault();
      window.hide();
    },
  });
}

module.exports = { createSystemTray };
