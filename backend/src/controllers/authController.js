const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseUtils');
const authService = require('../services/authService');
const passwordResetService = require('../services/passwordResetService');

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  sendSuccess(res, 201, result, 'Account created');
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  sendSuccess(res, 200, result, 'Logged in');
});

const refresh = asyncHandler(async (req, res) => {
  const result = await authService.refresh(req.body.refreshToken);
  sendSuccess(res, 200, result, 'Token refreshed');
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.body.refreshToken);
  sendSuccess(res, 200, {}, 'Logged out');
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  sendSuccess(res, 200, { user });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await passwordResetService.requestReset(req.body.email);
  sendSuccess(res, 200, result, 'If the email exists, a reset code was generated');
});

const resetPassword = asyncHandler(async (req, res) => {
  await passwordResetService.resetPassword(req.body);
  sendSuccess(res, 200, {}, 'Password updated. Please log in again.');
});

module.exports = { register, login, refresh, logout, me, forgotPassword, resetPassword };
