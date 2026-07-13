const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { ERROR_CODES } = require('../config/constants');
const { sendError } = require('../utils/responseUtils');

module.exports = function errorMiddleware(err, req, res, next) {
  if (err instanceof ApiError) {
    return sendError(res, err.statusCode, err.code, err.message, err.details);
  }

  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, 413, ERROR_CODES.BAD_REQUEST, 'File too large', []);
  }
  if (err && err.code === 'INVALID_FILE_TYPE') {
    return sendError(res, 400, ERROR_CODES.BAD_REQUEST, err.message, []);
  }

  if (!env.isProduction) {
    console.error('[error]', err);
  }

  const message = env.isProduction ? 'Internal server error' : (err.message || 'Internal server error');
  return sendError(res, 500, ERROR_CODES.INTERNAL_ERROR, message, []);
};
