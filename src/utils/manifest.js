function summarizeManifest(manifest) {
  const counts = manifest.files.reduce((acc, file) => {
    acc[file.type] = (acc[file.type] || 0) + 1;
    return acc;
  }, {});
  return {
    ownerUsername: manifest.ownerUsername,
    fileCount: manifest.files.length,
    imageCount: counts.image || 0,
    videoCount: counts.video || 0,
    outputDir: manifest.outputDir,
    reused: Boolean(manifest.reused),
    platform: manifest.platform || null,
  };
}

function formatSummary(manifest) {
  const s = summarizeManifest(manifest);
  return [
    s.reused ? '已复用已有下载 ✅' : '下载完成 ✅',
    s.platform ? `平台: ${s.platform}` : null,
    s.ownerUsername ? `作者: @${s.ownerUsername}` : null,
    `总文件: ${s.fileCount}`,
    `图片: ${s.imageCount}`,
    `视频: ${s.videoCount}`,
    `目录: ${s.outputDir}`
  ].filter(Boolean).join('\n');
}

module.exports = { summarizeManifest, formatSummary };
