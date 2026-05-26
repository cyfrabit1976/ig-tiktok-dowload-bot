const path = require('node:path');

async function cleanupOldDownloads(outRoot, maxAgeHours = 24) {
  const fs = require('node:fs');
  const root = path.resolve(outRoot);
  await fs.promises.mkdir(root, { recursive: true });
  const entries = await fs.promises.readdir(root, { withFileTypes: true });
  const cutoff = Date.now() - (maxAgeHours * 60 * 60 * 1000);
  const removed = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const fullPath = path.join(root, entry.name);
    const stat = await fs.promises.stat(fullPath);
    if (stat.mtimeMs < cutoff) {
      await fs.promises.rm(fullPath, { recursive: true, force: true });
      removed.push(fullPath);
    }
  }

  return { removed, removedCount: removed.length, cutoffIso: new Date(cutoff).toISOString() };
}

module.exports = { cleanupOldDownloads };
