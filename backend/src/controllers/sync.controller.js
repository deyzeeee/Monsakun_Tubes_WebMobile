const syncService = require('../services/sync.service');
const { sendSuccess } = require('../utils/response');

function getBundle(req, res, next) {
  try {
    const grade = req.query.grade !== undefined ? req.query.grade : 4;
    const includeAnswerHashes = req.query.includeAnswerHashes !== 'false';

    const bundle = syncService.getOfflineBundle({
      grade,
      includeAnswerHashes,
      user: req.user || null,
    });

    const etag = `"${bundle.version}"`;
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'private, max-age=60');

    // Hemat bandwidth pada sinyal lemah: jika versi klien sama, balas 304 tanpa payload
    const clientVersion = req.headers['if-none-match'] || req.query.sinceVersion;
    if (clientVersion && (clientVersion === etag || clientVersion === bundle.version)) {
      return res.status(304).end();
    }

    return sendSuccess(res, 'Paket data offline Monsakun berhasil diambil.', bundle);
  } catch (err) {
    return next(err);
  }
}

function getLeaderboardSnapshot(req, res, next) {
  try {
    const snapshot = syncService.getLeaderboardSnapshot({
      grade: req.query.grade,
      className: req.query.className,
      levelId: req.query.levelId,
      limit: req.query.limit,
    });

    const etag = `"${snapshot.version}"`;
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'public, max-age=30');

    const clientVersion = req.headers['if-none-match'] || req.query.sinceVersion;
    if (clientVersion && (clientVersion === etag || clientVersion === snapshot.version)) {
      return res.status(304).end();
    }

    return sendSuccess(res, 'Snapshot papan peringkat offline berhasil diambil.', snapshot);
  } catch (err) {
    return next(err);
  }
}

function syncAttempts(req, res, next) {
  try {
    const result = syncService.syncBatchAttempts(req.user, req.body || {});
    return sendSuccess(
      res,
      `Sinkronisasi selesai: ${result.summary.syncedCount} tersimpan, ${result.summary.duplicateCount} duplikat dilewati, ${result.summary.failedCount} gagal.`,
      result,
      200
    );
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getBundle,
  getLeaderboardSnapshot,
  syncAttempts,
};
