const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  normalizeInstagramUrl,
  extractInstagramUrl,
  buildPostId,
  buildPostDirName,
  formatSummary,
  cleanupOldDownloads,
  extractTikTokUrl,
  extractSupportedUrl,
  resolveUrl,
} = require('../src/index');

test('normalizeInstagramUrl accepts post url and strips query', () => {
  const url = normalizeInstagramUrl('https://www.instagram.com/p/abc123/?img_index=1&utm_source=ig_web_copy_link');
  assert.equal(url, 'https://www.instagram.com/p/abc123/');
});

test('normalizeInstagramUrl accepts reel url', () => {
  const url = normalizeInstagramUrl('https://www.instagram.com/reel/xyz999/?utm_source=ig_web_copy_link');
  assert.equal(url, 'https://www.instagram.com/reel/xyz999/');
});

test('extractInstagramUrl finds url in sentence', () => {
  const url = extractInstagramUrl('帮我下载这个 https://www.instagram.com/p/abc123/?foo=1 谢谢');
  assert.equal(url, 'https://www.instagram.com/p/abc123/?foo=1');
});

test('extractSupportedUrl finds tiktok url in sentence', () => {
  const url = extractSupportedUrl('试试这个 https://www.tiktok.com/@alice/video/1234567890 好不好');
  assert.equal(url, 'https://www.tiktok.com/@alice/video/1234567890');
});

test('extractTikTokUrl finds vm short url', () => {
  const url = extractTikTokUrl('发你一个 https://vm.tiktok.com/abcdefg/');
  assert.equal(url, 'https://vm.tiktok.com/abcdefg/');
});

test('normalizeInstagramUrl rejects unsupported path', () => {
  assert.throws(() => normalizeInstagramUrl('https://www.instagram.com/stories/abc/123/'), /目前只支持/);
});

test('resolveUrl rejects unsupported platform with clear message', async () => {
  await assert.rejects(() => resolveUrl('https://example.com/x'), /目前支持公开 Instagram 帖子/);
});

test('formatSummary prints counts', () => {
  const text = formatSummary({
    ownerUsername: 'alice',
    outputDir: '/tmp/x',
    reused: true,
    files: [
      { type: 'image' },
      { type: 'video' },
      { type: 'image' },
    ]
  });
  assert.match(text, /已复用已有下载/);
  assert.match(text, /总文件: 3/);
  assert.match(text, /图片: 2/);
  assert.match(text, /视频: 1/);
});

test('cleanupOldDownloads removes only stale directories', async () => {
  const tmp = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'insta-tool-'));
  const oldDir = path.join(tmp, 'old');
  const newDir = path.join(tmp, 'new');
  await fs.promises.mkdir(oldDir);
  await fs.promises.mkdir(newDir);
  const oldMs = Date.now() - (48 * 60 * 60 * 1000);
  await fs.promises.utimes(oldDir, oldMs / 1000, oldMs / 1000);

  const result = await cleanupOldDownloads(tmp, 24);
  assert.equal(result.removedCount, 1);
  assert.equal(fs.existsSync(oldDir), false);
  assert.equal(fs.existsSync(newDir), true);
});
