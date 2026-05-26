function sanitizeName(input) {
  return String(input || 'media')
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 80) || 'media';
}

module.exports = { sanitizeName };
