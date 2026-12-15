const syncService = require('../services/sync.service');
const { sendSuccess } = require('../utils/response');

async function getBundle(req, res, next) {
  try {
    const grade = req.query.grade !== undefined ? req.query.grade : 4;
    const includeAnswerHashes = req.query.includeAnswerHashes !== 'false';

    const bundle = await syncService.getOfflineBundle({
      grade,
      includeAnswerHashes,
      user: req.user || null,
    });

    const etag = `"${bundle.version}"`;
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'private, max-age=60');

    const clientVersion = req.headers['if-none-match'] || req.query.sinceVersion;
    if (clientVersion && (clientVersion === etag || clientVersion === bundle.version)) {
      return res.status(304).end();
    }

    return sendSuccess(res, 'Paket data offline Monsakun berhasil diambil.', bundle);
  } catch (err) {
    return next(err);
  }
}

async function getLeaderboardSnapshot(req, res, next) {
  try {
    const snapshot = await syncService.getLeaderboardSnapshot({
      grade: req.query.grade,
      className: req.query.className,
      levelId: req.query.levelId,
      limit: req.query.limit,
      user: req.user || null,
      scope: req.query.scope || 'teacher',
    });

    const etag = `"${snapshot.version}"`;
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'private, max-age=30');
    res.setHeader('Vary', 'Authorization');

    const clientVersion = req.headers['if-none-match'] || req.query.sinceVersion;
    if (clientVersion && (clientVersion === etag || clientVersion === snapshot.version)) {
      return res.status(304).end();
    }

    return sendSuccess(res, 'Snapshot papan peringkat offline berhasil diambil.', snapshot);
  } catch (err) {
    return next(err);
  }
}

async function syncAttempts(req, res, next) {
  try {
    const result = await syncService.syncBatchAttempts(req.user, req.body || {});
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
