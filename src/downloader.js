const path = require('node:path');
const crypto = require('node:crypto');
const { downloadFile, ensureDir, readManifestIfExists, writeManifest } = require('./utils/fs');

async function downloadMediaBundle(bundle, options = {}) {
  const outRoot = path.resolve(options.outDir || path.join(process.cwd(), 'downloads'));
  const outputDir = path.join(outRoot, bundle.meta.dirName || `${bundle.platform}_download`);

  if (!options.force) {
    const existing = await readManifestIfExists(outputDir);
    if (existing?.files?.every(file => file.filePath)) {
      return { ...existing, reused: true };
    }
  }

  const files = [];
  for (let i = 0; i < bundle.items.length; i += 1) {
    const item = bundle.items[i];
    const fileName = `${String(i + 1).padStart(2, '0')}_${item.kind || 'media'}${item.ext || ''}`;
    const filePath = await downloadFile(item.url, outputDir, fileName, stats => {
      if (typeof options.onProgress === 'function') {
        options.onProgress({ index: i + 1, fileCount: bundle.items.length, ...stats });
      }
    });
    files.push({
      index: i + 1,
      type: item.kind || 'media',
      filePath,
      sourceUrl: item.url,
      thumbnail: item.thumbnail || null,
    });
  }

  const manifest = {
    requestId: crypto.createHash('sha1').update(bundle.meta.normalizedUrl || bundle.meta.sourceUrl || JSON.stringify(bundle.items)).digest('hex').slice(0, 12),
    platform: bundle.platform,
    requestedUrl: bundle.meta.sourceUrl,
    normalizedUrl: bundle.meta.normalizedUrl || bundle.meta.sourceUrl,
    downloadedAt: new Date().toISOString(),
    outputDir,
    postId: bundle.meta.postId || null,
    ownerUsername: bundle.meta.ownerUsername || null,
    ownerFullname: bundle.meta.ownerFullname || null,
    caption: bundle.meta.caption || null,
    resultsNumber: bundle.meta.resultsNumber || files.length,
    files,
    reused: false,
  };

  await ensureDir(outputDir);
  await writeManifest(outputDir, manifest);
  return manifest;
}

module.exports = {
  downloadMediaBundle,
};
