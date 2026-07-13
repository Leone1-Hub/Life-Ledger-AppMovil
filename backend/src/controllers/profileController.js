const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseUtils');
const authService = require('../services/authService');

// GET /api/profile -> the authenticated user's public profile.
const getProfile = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  sendSuccess(res, 200, { user });
});

module.exports = { getProfile };
