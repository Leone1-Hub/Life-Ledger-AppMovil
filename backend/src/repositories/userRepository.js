const { v4: uuidv4 } = require('uuid');
const jsonRepository = require('./jsonRepository');
const { DATA_FILES } = require('../config/constants');
const { nowIso } = require('../utils/dateUtils');

const FILE = DATA_FILES.users;

async function findByEmail(email) {
  const all = await jsonRepository.readAll(FILE);
  const normalized = String(email).trim().toLowerCase();
  return all.find((u) => u.email === normalized) || null;
}

async function findById(id) {
  const all = await jsonRepository.readAll(FILE);
  return all.find((u) => u.id === id) || null;
}

async function create({ name, lastname, email, passwordHash }) {
  const all = await jsonRepository.readAll(FILE);
  const timestamp = nowIso();
  const user = {
    id: uuidv4(),
    name,
    lastname,
    email: String(email).trim().toLowerCase(),
    passwordHash,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  all.push(user);
  await jsonRepository.writeAll(FILE, all);
  return user;
}

async function updatePassword(id, passwordHash) {
  const all = await jsonRepository.readAll(FILE);
  const index = all.findIndex((u) => u.id === id);
  if (index === -1) return null;
  all[index] = { ...all[index], passwordHash, updatedAt: nowIso() };
  await jsonRepository.writeAll(FILE, all);
  return all[index];
}

module.exports = { findByEmail, findById, create, updatePassword };
