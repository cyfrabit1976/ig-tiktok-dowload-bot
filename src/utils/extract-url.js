function extractFirstSupportedUrl(text) {
  const m = String(text || '').match(/https?:\/\/(?:www\.)?(?:instagram\.com|(?:vm|vt|www)\.tiktok\.com)\/[^\s)]+/i);
  return m ? m[0] : null;
}

function extractInstagramUrl(text) {
  const m = String(text || '').match(/https?:\/\/(?:www\.)?instagram\.com\/[^\s)]+/i);
  return m ? m[0] : null;
}

function extractTikTokUrl(text) {
  const m = String(text || '').match(/https?:\/\/(?:(?:www|vm|vt)\.)?tiktok\.com\/[^\s)]+/i);
  return m ? m[0] : null;
}

module.exports = {
  extractFirstSupportedUrl,
  extractInstagramUrl,
  extractTikTokUrl,
};
