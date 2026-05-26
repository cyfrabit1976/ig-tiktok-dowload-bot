const { resolveUrl } = require('./router');
const { downloadMediaBundle } = require('./downloader');
const { cleanupOldDownloads } = require('./utils/cleanup');
const { formatSummary, summarizeManifest } = require('./utils/manifest');
const { extractFirstSupportedUrl, extractInstagramUrl, extractTikTokUrl } = require('./utils/extract-url');
const instagram = require('./platforms/instagram');

async function downloadPost(url, options = {}) {
  const outDir = options.outDir;
  if (options.cleanupBeforeDownloadHours && outDir) {
    await cleanupOldDownloads(outDir, options.cleanupBeforeDownloadHours);
  }

  const bundle = await resolveUrl(url);
  return downloadMediaBundle(bundle, options);
}

async function downloadInstagramPost(url, options = {}) {
  return downloadPost(url, options);
}

module.exports = {
  downloadPost,
  downloadInstagramPost,
  resolveUrl,
  formatSummary,
  summarizeManifest,
  cleanupOldDownloads,
  extractSupportedUrl: extractFirstSupportedUrl,
  extractInstagramUrl,
  extractTikTokUrl,
  normalizeInstagramUrl: instagram.normalizeUrl,
  buildPostId: instagram.buildPostId,
  buildPostDirName: instagram.buildPostDirName,
};
