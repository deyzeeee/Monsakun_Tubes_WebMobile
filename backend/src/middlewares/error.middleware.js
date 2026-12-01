const { sendError } = require('../utils/response');

function notFoundHandler(req, res) {
  return sendError(res, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`, 404, null);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err && err.type === 'entity.parse.failed') {
    return sendError(res, 'Format JSON pada request body tidak valid.', 400, null);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi kesalahan internal pada server.';
  const details = err.details || null;

  if (statusCode >= 500) {
    console.error('[ServerError]', err);
  }

  return sendError(res, message, statusCode, details);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
