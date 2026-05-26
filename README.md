# Instagram + TikTok 下载工具

给主人做的小工具：下载 **公开** Instagram / TikTok 链接里的图片和视频。

## 当前已实现

- CLI：输入链接后下载到本地文件夹
- Telegram Bot：发链接给 bot，bot 回传图片/视频
- 支持 **Instagram** 公开帖子 / Reels / TV
- 支持 **TikTok** 视频 / 图片帖（photomode / slides）
- 自动清洗部分分享链接参数
- 同一条帖子默认避免重复下载
- 自动保存 `manifest.json`
- CLI 下载进度与摘要输出
- 自动清理旧下载（默认清理 24 小时前的目录）
- `/cleanup` 命令可手动清理

## 限制

- 仅支持 **公开内容**
- 暂不支持 **私密账号**、**Stories**、需要登录权限的内容
- Instagram / TikTok 反爬变动时，解析可能失效，需要更新方案
- TikTok 目前使用第三方轻量库解析，偶发失败时可能需要重试

## Telegram Bot 默认清理规则

- 每次下载前，自动清理 **24 小时前** 的旧下载目录
- 也可以发送 `/cleanup` 手动清理
- 可用环境变量 `CLEANUP_HOURS` 调整，例如 `12` 表示清理 12 小时前的旧文件

## 安装

```bash
cd insta-tool
npm install
```

## CLI 用法

```bash
cd insta-tool

# Instagram
node src/cli.js 'https://www.instagram.com/p/xxxxx/'
node src/cli.js 'https://www.instagram.com/reel/xxxxx/' --out=./downloads

# TikTok 视频 / 图片帖
node src/cli.js 'https://vt.tiktok.com/xxxxxx/'
node src/cli.js 'https://www.tiktok.com/@user/video/1234567890' --json

# 通用参数
node src/cli.js 'https://www.instagram.com/p/xxxxx/' --force
```

## Bot 启动

### 方式 1：直接运行

```bash
export TELEGRAM_BOT_TOKEN='你的 bot token'
export DOWNLOAD_DIR='/root/ig-tiktok-dowload-bot/downloads'
export CLEANUP_HOURS='24'
node src/bot.js
```

### 方式 2：使用 PM2（推荐）

先复制环境变量模板：

```bash
cp .env.example .env
```

编辑 `.env` 填入真实 token，然后启动：

```bash
export $(grep -v '^#' .env | xargs)
pm2 start ecosystem.config.js
pm2 save
```

查看状态和日志：

```bash
pm2 status
pm2 logs insta-tool-bot --lines 50
```

如果修改了 `.env`，记得重启：

```bash
export $(grep -v '^#' .env | xargs)
pm2 restart insta-tool-bot --update-env
```

## VPS 部署建议

- 推荐使用 **Node 20 LTS**
- 如果遇到 `ReferenceError: File is not defined`，通常是 Node 版本过旧，请升级 Node 后重新安装依赖：

```bash
rm -rf node_modules package-lock.json
npm install
```

- Telegram bot token 不要提交到 git；项目已通过 `.gitignore` 忽略 `.env`
- 如果 token 泄露，去 **BotFather** 重置后，更新 `.env` 并执行：

```bash
export $(grep -v '^#' .env | xargs)
pm2 restart insta-tool-bot --update-env
```

## Bot 使用

- 直接发 **Instagram** 或 **TikTok** 链接
- bot 会自动识别平台并下载媒体
- 支持回传：
  - 视频
  - 图片

## 项目结构

```bash
src/
  bot.js
  cli.js
  downloader.js
  router.js
  platforms/
    instagram.js
    tiktok.js
  utils/
    cleanup.js
    extract-url.js
    fs.js
    manifest.js
    names.js
```

