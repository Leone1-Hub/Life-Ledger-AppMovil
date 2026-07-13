const { v4: uuidv4 } = require('uuid');
const jsonRepository = require('./jsonRepository');
const { DATA_FILES } = require('../config/constants');
const { nowIso } = require('../utils/dateUtils');

const FILE = DATA_FILES.passwordResets;

async function create({ userId, codeHash, expiresAt }) {
  const all = await jsonRepository.readAll(FILE);
  const cleaned = all.filter((r) => r.userId !== userId);
  const record = {
    id: uuidv4(),
    userId,
    codeHash,
    expiresAt,
    used: false,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  cleaned.push(record);
  await jsonRepository.writeAll(FILE, cleaned);
  return record;
}

async function findActiveByUser(userId) {
  const all = await jsonRepository.readAll(FILE);
  return all.find((r) => r.userId === userId && !r.used) || null;
}

async function markUsed(id) {
  const all = await jsonRepository.readAll(FILE);
  const index = all.findIndex((r) => r.id === id);
  if (index === -1) return null;
  all[index] = { ...all[index], used: true, updatedAt: nowIso() };
  await jsonRepository.writeAll(FILE, all);
  return all[index];
}

module.exports = { create, findActiveByUser, markUsed };
