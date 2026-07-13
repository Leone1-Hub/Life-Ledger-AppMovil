const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const sessionRepository = require('../repositories/sessionRepository');
const ApiError = require('../utils/ApiError');

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, type: 'access' },
    env.jwt.accessSecret,
    { expiresIn: env.jwt.accessExpiresIn }
  );
}

function signRefreshToken(user) {
  const jti = crypto.randomUUID();
  return jwt.sign(
    { sub: user.id, type: 'refresh', jti },
    env.jwt.refreshSecret,
    { expiresIn: env.jwt.refreshExpiresIn }
  );
}

function verifyAccessToken(token) {
  try {
    const payload = jwt.verify(token, env.jwt.accessSecret);
    if (payload.type !== 'access') throw new Error('wrong type');
    return payload;
  } catch (error) {
    throw ApiError.unauthorized('Invalid or expired access token');
  }
}

function verifyRefreshToken(token) {
  try {
    const payload = jwt.verify(token, env.jwt.refreshSecret);
    if (payload.type !== 'refresh') throw new Error('wrong type');
    return payload;
  } catch (error) {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }
}

async function issueTokens(user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const payload = jwt.decode(refreshToken);
  await sessionRepository.create({
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(payload.exp * 1000).toISOString(),
  });
  return { accessToken, refreshToken };
}

async function rotateTokens(refreshToken, user) {
  const oldHash = hashToken(refreshToken);
  const session = await sessionRepository.findByTokenHash(oldHash);
  if (!session) {
    throw ApiError.unauthorized('Session not found or already invalidated');
  }
  await sessionRepository.removeByTokenHash(oldHash);
  return issueTokens(user);
}

async function revokeSession(refreshToken) {
  return sessionRepository.removeByTokenHash(hashToken(refreshToken));
}

module.exports = {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  issueTokens,
  rotateTokens,
  revokeSession,
};
