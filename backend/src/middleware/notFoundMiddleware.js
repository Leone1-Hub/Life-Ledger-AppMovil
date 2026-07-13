const { sendError } = require('../utils/responseUtils');
const { ERROR_CODES } = require('../config/constants');

module.exports = function notFoundMiddleware(req, res) {
  return sendError(res, 404, ERROR_CODES.NOT_FOUND, `Route not found: ${req.method} ${req.originalUrl}`);
};
