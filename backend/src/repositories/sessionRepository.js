const { v4: uuidv4 } = require('uuid');
const jsonRepository = require('./jsonRepository');
const { DATA_FILES } = require('../config/constants');
const { nowIso } = require('../utils/dateUtils');

const FILE = DATA_FILES.sessions;

async function create({ userId, tokenHash, expiresAt }) {
  const all = await jsonRepository.readAll(FILE);
  const session = {
    id: uuidv4(),
    userId,
    tokenHash,
    expiresAt,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  all.push(session);
  await jsonRepository.writeAll(FILE, all);
  return session;
}

async function findByTokenHash(tokenHash) {
  const all = await jsonRepository.readAll(FILE);
  return all.find((s) => s.tokenHash === tokenHash) || null;
}

async function removeByTokenHash(tokenHash) {
  const all = await jsonRepository.readAll(FILE);
  const filtered = all.filter((s) => s.tokenHash !== tokenHash);
  if (filtered.length === all.length) return false;
  await jsonRepository.writeAll(FILE, filtered);
  return true;
}

async function removeAllForUser(userId) {
  const all = await jsonRepository.readAll(FILE);
  const filtered = all.filter((s) => s.userId !== userId);
  await jsonRepository.writeAll(FILE, filtered);
  return all.length - filtered.length;
}

module.exports = { create, findByTokenHash, removeByTokenHash, removeAllForUser };
