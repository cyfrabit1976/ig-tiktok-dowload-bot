#!/usr/bin/env node
const path = require('node:path');
const { downloadPost, formatSummary } = require('./index');

async function main() {
  const args = process.argv.slice(2);
  const url = args.find(a => !a.startsWith('--'));
  const outFlag = args.find(a => a.startsWith('--out='));
  const jsonMode = args.includes('--json');
  const force = args.includes('--force');
  const outDir = outFlag ? outFlag.slice('--out='.length) : path.join(process.cwd(), 'downloads');

  if (!url) {
    console.error('用法: node src/cli.js <instagram-or-tiktok-url> [--out=目录] [--json] [--force]');
    process.exit(1);
  }

  const manifest = await downloadPost(url, {
    outDir,
    force,
    onProgress: stats => {
      if (!jsonMode && Number.isFinite(stats.progress)) {
        const pct = Math.round(stats.progress);
        process.stdout.write(`\r下载中: 第 ${stats.index}/${stats.fileCount} 个文件 ${pct}%   `);
      }
    }
  });

  if (!jsonMode) {
    process.stdout.write('\n');
    console.log(formatSummary(manifest));
  } else {
    console.log(JSON.stringify(manifest, null, 2));
  }
}

main().catch(err => {
  console.error('\n下载失败:', err.message || err);
  process.exit(1);
});
