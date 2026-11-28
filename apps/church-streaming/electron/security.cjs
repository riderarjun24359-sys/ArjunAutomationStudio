const path = require("node:path");
const { fileURLToPath } = require("node:url");

function isTrustedNavigation(value, devUrl, packagedFilePath) {
  let target;
  try { target = new URL(value); } catch { return false; }
  if (devUrl) {
    let dev;
    try { dev = new URL(devUrl); } catch { return false; }
    const loopback = dev.hostname === "127.0.0.1" || dev.hostname === "localhost" || dev.hostname === "[::1]";
    return loopback && dev.protocol === "http:" && target.origin === dev.origin;
  }
  if (target.protocol !== "file:" || typeof packagedFilePath !== "string" || !packagedFilePath) return false;
  try { return path.resolve(fileURLToPath(target)) === path.resolve(packagedFilePath); }
  catch { return false; }
}

function isTrustedIpcSender(event, devUrl, packagedFilePath) {
  if (!event?.sender || !event?.senderFrame || event.senderFrame !== event.sender.mainFrame) return false;
  return isTrustedNavigation(event.senderFrame.url, devUrl, packagedFilePath);
}

module.exports = { isTrustedIpcSender, isTrustedNavigation };