const os = require("node:os");
const fs = require("node:fs");
const path = require("node:path");

function collectSystemDiagnostics(userDataDirectory, providers = {}) {
  const platform = providers.platform ?? os.platform();
  const arch = providers.arch ?? os.arch();
  const release = providers.release ?? os.release();
  const totalMemory = providers.totalMemory ?? os.totalmem();
  const freeMemory = providers.freeMemory ?? os.freemem();
  const cpuList = providers.cpus ?? os.cpus();
  const uptimeSeconds = providers.uptime ?? os.uptime();
  const interfaces = (providers.networkInterfaces ?? os.networkInterfaces)();
  let disk = { available: false, totalBytes: null, freeBytes: null };
  try {
    const stats = (providers.statfs ?? fs.statfsSync)(path.resolve(userDataDirectory));
    disk = {
      available: true,
      totalBytes: Number(stats.blocks) * Number(stats.bsize),
      freeBytes: Number(stats.bavail) * Number(stats.bsize),
    };
  } catch {
    // Disk diagnostics remain explicitly unavailable rather than guessed.
  }
  const interfaceEntries = Object.values(interfaces).flat().filter(Boolean);
  const onlineInterfaceCount = interfaceEntries.filter((entry) => !entry.internal).length;
  return {
    generatedAt: new Date().toISOString(),
    app: { name: "Arjun Church Streaming OS", diagnosticVersion: 1 },
    system: {
      platform,
      architecture: arch,
      osRelease: release,
      cpuCoreCount: cpuList.length,
      totalMemoryBytes: totalMemory,
      freeMemoryBytes: freeMemory,
      uptimeSeconds,
    },
    storage: disk,
    network: {
      detectedInterfaceCount: interfaceEntries.length,
      nonLoopbackInterfaceCount: onlineInterfaceCount,
      internetConnectivityVerified: false,
      note: "Network interface presence does not prove internet access or upload bandwidth.",
    },
    privacy: {
      includesPrivateIpAddresses: false,
      includesMacAddresses: false,
      includesHostName: false,
      includesCredentials: false,
      includesStreamKeys: false,
      includesMediaFileNames: false,
    },
  };
}

module.exports = { collectSystemDiagnostics };
