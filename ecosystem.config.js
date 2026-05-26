module.exports = {
  apps: [
    {
      name: 'insta-tool-bot',
      script: 'src/bot.js',
      cwd: '/root/ig-tiktok-dowload-bot',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env: {
        TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
        DOWNLOAD_DIR: process.env.DOWNLOAD_DIR || '/root/ig-tiktok-dowload-bot/downloads',
        CLEANUP_HOURS: process.env.CLEANUP_HOURS || '24',
      },
    },
  ],
};
