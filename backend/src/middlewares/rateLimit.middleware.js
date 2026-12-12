const { sendError } = require('../utils/response');

/**
 * Lightweight in-memory sliding-window rate limiter.
 * Otomatis dilewati saat NODE_ENV === 'test' agar automated testing tidak terblokir.
 */
function createRateLimiter({ windowMs = 60 * 1000, max = 100, message = 'Terlalu banyak permintaan. Coba lagi sebentar.' } = {}) {
  const hits = new Map();

  // Bersihkan entri kadaluarsa secara berkala agar memori tidak membengkak
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of hits.entries()) {
      const valid = timestamps.filter((t) => now - t < windowMs);
      if (valid.length === 0) hits.delete(key);
      else hits.set(key, valid);
    }
  }, Math.max(30 * 1000, windowMs));
  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return (req, res, next) => {
    if (process.env.NODE_ENV === 'test') {
      return next();
    }

    const clientIp =
      (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
      req.ip ||
      req.socket?.remoteAddress ||
      'unknown';

    const key = `${clientIp}:${req.baseUrl || ''}`;
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);

    if (recent.length >= max) {
      res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      return sendError(res, message, 429, null);
    }

    recent.push(now);
    hits.set(key, recent);
    return next();
  };
}

module.exports = { createRateLimiter };
