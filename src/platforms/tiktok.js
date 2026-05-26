const { Downloader } = require('@tobyg74/tiktok-api-dl');
const { sanitizeName } = require('../utils/names');

function canHandle(url) {
  try {
    const u = new URL(String(url || '').trim());
    return /(^|\.)(tiktok\.com)$/i.test(u.hostname) || /^(vm|vt)\.tiktok\.com$/i.test(u.hostname);
  } catch {
    return false;
  }
}

function normalizeUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) throw new Error('请提供 TikTok 链接');
  const u = new URL(raw);
  if (!/(^|\.)(tiktok\.com)$/i.test(u.hostname) && !/^(vm|vt)\.tiktok\.com$/i.test(u.hostname)) {
    throw new Error('只支持 tiktok.com 链接');
  }
  return u.toString();
}

function buildPostId(result = {}) {
  return String(result.id || 'tiktok');
}

function buildPostDirName(author, postId) {
  return `${sanitizeName(author || 'tiktok')}_${sanitizeName(postId)}`;
}

function inferImageExt(url) {
  const m = String(url || '').match(/\.(jpg|jpeg|png|webp)(?:\?|$)/i);
  return m ? `.${m[1].toLowerCase()}` : '.jpg';
}

function first(arr) {
  return Array.isArray(arr) ? arr[0] || null : null;
}

async function resolve(url) {
  const normalizedUrl = normalizeUrl(url);
  const response = await Downloader(normalizedUrl, {
    version: 'v1',
    showOriginalResponse: false,
  });

  if (!response || response.status !== 'success' || !response.result) {
    throw new Error(response?.message || 'TikTok 解析失败');
  }

  const result = response.result;
  const items = [];

  if (result.type === 'video' && result.video) {
    const videoUrl = first(result.video.downloadAddr) || first(result.video.playAddr);
    if (!videoUrl) throw new Error('TikTok 视频链接解析失败');
    items.push({
      index: 1,
      url: videoUrl,
      kind: 'video',
      ext: '.mp4',
      thumbnail: first(result.video.cover) || first(result.cover) || null,
    });
  }

  if (Array.isArray(result.images) && result.images.length) {
    result.images.forEach((imageUrl, index) => {
      items.push({
        index: index + 1,
        url: imageUrl,
        kind: 'image',
        ext: inferImageExt(imageUrl),
        thumbnail: imageUrl,
      });
    });
  }

  if (!items.length) {
    throw new Error('TikTok 没有解析到可下载媒体');
  }

  const postId = buildPostId(result);
  const ownerUsername = result.author?.username || null;
  return {
    platform: 'tiktok',
    type: result.type === 'image' ? 'slideshow' : result.type,
    items,
    meta: {
      sourceUrl: url,
      normalizedUrl,
      postId,
      ownerUsername,
      ownerFullname: result.author?.nickname || null,
      caption: result.desc || null,
      dirName: buildPostDirName(ownerUsername || 'tiktok', postId),
      resultsNumber: items.length,
    }
  };
}

module.exports = {
  canHandle,
  resolve,
  normalizeUrl,
  buildPostId,
  buildPostDirName,
};
