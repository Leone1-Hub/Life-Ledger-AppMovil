function sendSuccess(res, statusCode, data = {}, message) {
  const body = { success: true, data };
  if (message) {
    body.message = message;
  }
  return res.status(statusCode).json(body);
}

function sendError(res, statusCode, code, message, details = []) {
  return res.status(statusCode).json({
    success: false,
    error: { code, message, details },
  });
}

module.exports = { sendSuccess, sendError };
