const schoolService = require('../services/school.service');
const { sendSuccess } = require('../utils/response');

async function lookup(req, res, next) {
  try {
    const data = await schoolService.lookupSchoolByCode(req.query.code || '');
    res.setHeader('Cache-Control', 'no-store');
    return sendSuccess(res, 'Sekolah ditemukan.', data, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  lookup,
};
