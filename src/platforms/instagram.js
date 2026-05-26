const { instagramGetUrl } = require('instagram-url-direct');
const { sanitizeName } = require('../utils/names');

function canHandle(url) {
  try {
    const u = new URL(String(url || '').trim());
    return /(^|\.)instagram\.com$/i.test(u.hostname);
  } catch {
    return false;
  }
}

function extFromMedia(media) {
  if (media?.type === 'video') return '.mp4';
  const mediaUrl = media?.url || '';
  const m = mediaUrl.match(/\.(jpg|jpeg|png|webp)(?:\?|$)/i);
  return m ? `.${m[1].toLowerCase()}` : '.jpg';
}

function normalizeUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) throw new Error('请提供 Instagram 链接');

  const u = new URL(raw);
  if (!/(^|\.)instagram\.com$/i.test(u.hostname)) throw new Error('只支持 instagram.com 链接');

  const parts = u.pathname.split('/').filter(Boolean);
  if (parts[0] === 'share' && parts[1]) {
    return `https://www.instagram.com/${parts[1]}/${parts[2] || ''}/`.replace(/\/+?/g, '/').replace('https:/', 'https://');
  }

  const allowed = new Set(['p', 'reel', 'tv']);
  if (!allowed.has(parts[0]) || !parts[1]) {
    throw new Error('目前只支持 Instagram 公开帖子、Reels 或 TV 链接');
  }

  return new URL(`https://www.instagram.com/${parts[0]}/${parts[1]}/`).toString();
}

function buildPostId(normalizedUrl) {
  const u = new URL(normalizedUrl);
  const parts = u.pathname.split('/').filter(Boolean);
  return `${parts[0]}_${parts[1]}`;
}

function buildPostDirName(owner, postId) {
  return `${sanitizeName(owner)}_${sanitizeName(postId)}`;
}

async function resolve(url) {
  const normalizedUrl = normalizeUrl(url);
  const data = await instagramGetUrl(normalizedUrl);
  if (!data?.media_details?.length) {
    throw new Error('没有解析到可下载媒体，可能是私密内容、限流，或链接类型暂不支持');
  }

  const items = data.media_details.map((media, index) => ({
    index: index + 1,
    url: media.url,
    kind: media.type || 'media',
    ext: extFromMedia(media),
    thumbnail: media.thumbnail || null,
  }));

  return {
    platform: 'instagram',
    type: items.length > 1 ? 'carousel' : (items[0]?.kind || 'media'),
    items,
    meta: {
      sourceUrl: url,
      normalizedUrl,
      postId: buildPostId(normalizedUrl),
      ownerUsername: data.post_info?.owner_username || null,
      ownerFullname: data.post_info?.owner_fullname || null,
      caption: data.post_info?.caption || null,
      dirName: buildPostDirName(data.post_info?.owner_username || 'instagram', buildPostId(normalizedUrl)),
      resultsNumber: data.results_number || items.length,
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
