const fs = require('node:fs');
const path = require('node:path');
const { DownloaderHelper } = require('node-downloader-helper');

async function pathExists(target) {
  try {
    await fs.promises.access(target, fs.constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function readJsonIfExists(filePath) {
  if (!(await pathExists(filePath))) return null;
  return JSON.parse(await fs.promises.readFile(filePath, 'utf8'));
}

async function ensureDir(dirPath) {
  await fs.promises.mkdir(dirPath, { recursive: true });
}

async function downloadFile(url, outDir, fileName, onProgress) {
  await ensureDir(outDir);
  const dl = new DownloaderHelper(url, outDir, {
    fileName,
    retry: { maxRetries: 2, delay: 800 },
    override: true,
    removeOnStop: true,
    removeOnFail: false,
    httpsRequestOptions: {
      headers: {
        'user-agent': 'Mozilla/5.0 OpenClaw Insta Tool'
      }
    }
  });

  return new Promise((resolve, reject) => {
    if (onProgress) dl.on('progress.throttled', stats => onProgress(stats));
    dl.on('end', info => resolve(info.filePath));
    dl.on('error', reject);
    dl.start().catch(reject);
  });
}

async function writeManifest(outDir, manifest) {
  await ensureDir(outDir);
  const manifestPath = path.join(outDir, 'manifest.json');
  await fs.promises.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
  return manifestPath;
}

async function readManifestIfExists(outDir) {
  return readJsonIfExists(path.join(outDir, 'manifest.json'));
}

module.exports = {
  pathExists,
  readJsonIfExists,
  ensureDir,
  downloadFile,
  writeManifest,
  readManifestIfExists,
};
