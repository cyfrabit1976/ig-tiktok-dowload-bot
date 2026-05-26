const instagram = require('./platforms/instagram');
const tiktok = require('./platforms/tiktok');

const resolvers = [instagram, tiktok];

async function resolveUrl(url) {
  for (const resolver of resolvers) {
    if (resolver.canHandle(url)) {
      return resolver.resolve(url);
    }
  }
  throw new Error('暂不支持这个链接，目前支持公开 Instagram 帖子 / Reels / TV，以及 TikTok 视频 / 图片帖');
}

module.exports = {
  resolveUrl,
};
