const syncService = require('../services/sync.service');
const { sendSuccess } = require('../utils/response');

async function getRanking(req, res, next) {
  try {
    const snapshot = await syncService.getLeaderboardSnapshot({
      grade: req.query.grade,
      className: req.query.className,
      levelId: req.query.levelId,
      limit: req.query.limit || 20,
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

    return sendSuccess(res, 'Papan peringkat siswa berhasil diambil.', snapshot);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getRanking,
};
