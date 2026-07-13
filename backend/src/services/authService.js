// Registro back Validaciones
const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');
const sessionRepository = require('../repositories/sessionRepository');
const tokenService = require('./tokenService');
const ApiError = require('../utils/ApiError');

const SALT_ROUNDS = 10;

// Strips passwordHash and any sensitive fields before sending to the client.
function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    lastname: user.lastname,
    email: user.email,
  };
}

async function register({ name, lastname, email, password }) {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw ApiError.conflict('That email is already registered');
  }
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userRepository.create({ name, lastname, email, passwordHash });
  const tokens = await tokenService.issueTokens(user);
  return { user: toPublicUser(user), ...tokens };
}

async function login({ email, password }) {
  const user = await userRepository.findByEmail(email);
  const hash = user ? user.passwordHash : '$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinv';
  const valid = await bcrypt.compare(password, hash);
  if (!user || !valid) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  const tokens = await tokenService.issueTokens(user);
  return { user: toPublicUser(user), ...tokens };
}

async function refresh(refreshToken) {
  const payload = tokenService.verifyRefreshToken(refreshToken);
  const user = await userRepository.findById(payload.sub);
  if (!user) {
    throw ApiError.unauthorized('User no longer exists');
  }
  const tokens = await tokenService.rotateTokens(refreshToken, user);
  return { user: toPublicUser(user), ...tokens };
}

async function logout(refreshToken) {
  if (refreshToken) {
    await tokenService.revokeSession(refreshToken);
  }
}

async function getMe(userId) {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }
  return toPublicUser(user);
}

module.exports = { register, login, refresh, logout, getMe, toPublicUser, SALT_ROUNDS };
