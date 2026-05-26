const path = require('node:path');
const { Bot, InputFile } = require('grammy');
const { downloadPost, extractSupportedUrl, formatSummary, cleanupOldDownloads } = require('./index');
const { version } = require('../package.json');

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  throw new Error('缺少 TELEGRAM_BOT_TOKEN');
}

const DOWNLOAD_DIR = path.resolve(process.env.DOWNLOAD_DIR || path.join(process.cwd(), 'downloads'));
const CLEANUP_HOURS = Number(process.env.CLEANUP_HOURS || 24);
const bot = new Bot(token);
const activeByChat = new Map();

bot.command('start', ctx => ctx.reply('把 Instagram 或 TikTok 链接发给我，我帮你下载公开图片/视频。'));
bot.command('help', ctx => ctx.reply('支持公开的 Instagram 帖子 / Reels / TV，以及 TikTok 视频 / 图片帖。\n直接发送链接即可。\n默认会自动清理 24 小时前的旧下载。\n暂不支持私密内容和 Stories。'));
bot.command('ping', ctx => ctx.reply('pong ✅'));
bot.command('status', ctx => ctx.reply([
  '状态正常 ✅',
  `版本: ${version}`,
  '支持: Instagram / TikTok',
  `下载目录: ${DOWNLOAD_DIR}`,
  `清理规则: ${CLEANUP_HOURS} 小时`,
].join('\n')));
bot.command('cleanup', async ctx => {
  const result = await cleanupOldDownloads(DOWNLOAD_DIR, CLEANUP_HOURS);
  await ctx.reply(`清理完成 ✅\n删除目录: ${result.removedCount}\n规则: 删除 ${CLEANUP_HOURS} 小时前的旧下载`);
});

bot.on('message:text', async ctx => {
  const chatId = String(ctx.chat.id);
  const url = extractSupportedUrl(ctx.message.text);
  if (!url) {
    await ctx.reply('请直接发 Instagram 或 TikTok 链接给我。');
    return;
  }

  if (activeByChat.get(chatId)) {
    await ctx.reply('我还在处理你上一条链接，等我一下下，再发新的给我吧。');
    return;
  }

  activeByChat.set(chatId, true);
  let statusMessage = null;

  try {
    statusMessage = await ctx.reply('收到，正在解析并下载，请稍等一点点…');

    const manifest = await downloadPost(url, {
      outDir: DOWNLOAD_DIR,
      cleanupBeforeDownloadHours: CLEANUP_HOURS,
    });

    if (statusMessage) {
      await ctx.api.editMessageText(ctx.chat.id, statusMessage.message_id, manifest.reused ? '这个链接我之前下过啦，正在把已有文件发给你…' : '下载完成，正在把文件发给你…');
    }

    for (const file of manifest.files) {
      const input = new InputFile(file.filePath);
      if (file.type === 'video') {
        await ctx.replyWithVideo(input);
      } else if (file.type === 'image') {
        await ctx.replyWithPhoto(input);
      } else {
        await ctx.replyWithDocument(input);
      }
    }

    let summary = formatSummary(manifest);
    if (manifest.caption) {
      summary += `\n文案: ${manifest.caption}`;
    }
    await ctx.reply(summary);
  } catch (err) {
    const message = `下载失败：${err.message || err}`;
    if (statusMessage) {
      try {
        await ctx.api.editMessageText(ctx.chat.id, statusMessage.message_id, message);
      } catch {
        await ctx.reply(message);
      }
    } else {
      await ctx.reply(message);
    }
  } finally {
    activeByChat.delete(chatId);
  }
});

bot.catch(err => {
  console.error('Bot error:', err.error || err.ctx || err);
});

bot.start();
console.log(`Media Telegram bot started. cleanup=${CLEANUP_HOURS}h`);
