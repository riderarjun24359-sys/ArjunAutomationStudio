function isTrustedIpcSender(event, devUrl) {
  if (!event?.sender || !event?.senderFrame || event.senderFrame !== event.sender.mainFrame) return false;
  let senderUrl;
  try { senderUrl = new URL(event.senderFrame.url); } catch { return false; }
  if (devUrl) {
    let dev;
    try { dev = new URL(devUrl); } catch { return false; }
    const loopback = dev.hostname === "127.0.0.1" || dev.hostname === "localhost" || dev.hostname === "[::1]";
    return loopback && dev.protocol === "http:" && senderUrl.origin === dev.origin;
  }
  return senderUrl.protocol === "file:" && senderUrl.pathname.endsWith("/dist/index.html");
}

module.exports = { isTrustedIpcSender };