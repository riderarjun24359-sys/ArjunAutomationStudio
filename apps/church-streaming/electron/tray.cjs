const { deflateSync } = require("node:zlib");

function pngChunk(type, data) {
  const name = Buffer.from(type);
  const chunk = Buffer.alloc(12 + data.length);
  chunk.writeUInt32BE(data.length, 0);
  name.copy(chunk, 4);
  data.copy(chunk, 8);
  let crc = 0xffffffff;
  for (const byte of chunk.subarray(4, 8 + data.length)) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (-(crc & 1) & 0xedb88320);
  }
  chunk.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 8 + data.length);
  return chunk;
}

function createTrayPng() {
  const width = 32;
  const height = 32;
  const pixels = Buffer.alloc(width * height * 4);
  const paint = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const offset = (y * width + x) * 4;
    pixels[offset] = 255;
    pixels[offset + 1] = 255;
    pixels[offset + 2] = 255;
    pixels[offset + 3] = 255;
  };
  for (let y = 3; y <= 8; y += 1) for (let x = 15; x <= 16; x += 1) paint(x, y);
  for (let y = 5; y <= 6; y += 1) for (let x = 13; x <= 18; x += 1) paint(x, y);
  for (let y = 8; y <= 14; y += 1) {
    const inset = 14 - y;
    for (let x = 16 - inset; x <= 16 + inset; x += 1) paint(x, y);
  }
  for (let y = 14; y <= 28; y += 1) for (let x = 7; x <= 24; x += 1) paint(x, y);
  for (let y = 21; y <= 28; y += 1) for (let x = 14; x <= 17; x += 1) {
    const offset = (y * width + x) * 4;
    pixels.fill(0, offset, offset + 4);
  }
  const scanlines = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y += 1) {
    pixels.copy(scanlines, y * (1 + width * 4) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", deflateSync(scanlines)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function createSystemTray({ app, Menu, Tray, nativeImage, getWindow, platform = process.platform }) {
  const icon = nativeImage.createFromBuffer(createTrayPng());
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
