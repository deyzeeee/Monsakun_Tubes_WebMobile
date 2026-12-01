/**
 * Helper standar format response API Monsakun.
 * Semua endpoint wajib mengembalikan struktur:
 * {
 *   "status": "success | error",
 *   "message": "Pesan singkat",
 *   "data": {}
 * }
 */

function sendSuccess(res, message, data = {}, statusCode = 200) {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data,
  });
}

function sendError(res, message, statusCode = 500, data = null) {
  return res.status(statusCode).json({
    status: 'error',
    message,
    data,
  });
}

module.exports = {
  sendSuccess,
  sendError,
};
