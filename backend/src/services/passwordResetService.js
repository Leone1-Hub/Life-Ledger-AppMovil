const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');
const passwordResetRepository = require('../repositories/passwordResetRepository');
const sessionRepository = require('../repositories/sessionRepository');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const CODE_TTL_MS = 10 * 60 * 1000;

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function requestReset(email) {
  const user = await userRepository.findByEmail(email);
  const response = { delivery: env.isProduction ? 'email' : 'development' };

  if (!user) {
    return response;
  }

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 10);
  await passwordResetRepository.create({
    userId: user.id,
    codeHash,
    expiresAt: new Date(Date.now() + CODE_TTL_MS).toISOString(),
  });

  if (!env.isProduction) {
    response.devResetCode = code;
  }
  return response;
}

async function resetPassword({ email, code, newPassword }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw ApiError.badRequest('Invalid code or email');
  }
  const record = await passwordResetRepository.findActiveByUser(user.id);
  if (!record) {
    throw ApiError.badRequest('No active reset request. Request a new code.');
  }
  if (new Date(record.expiresAt).getTime() < Date.now()) {
    throw ApiError.badRequest('The reset code has expired. Request a new one.');
  }
  const matches = await bcrypt.compare(String(code), record.codeHash);
  if (!matches) {
    throw ApiError.badRequest('Invalid reset code');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await userRepository.updatePassword(user.id, passwordHash);
  await passwordResetRepository.markUsed(record.id);
  await sessionRepository.removeAllForUser(user.id);
}

module.exports = { requestReset, resetPassword };
