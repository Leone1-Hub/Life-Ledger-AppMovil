const { v4: uuidv4 } = require('uuid');
const jsonRepository = require('./jsonRepository');
const { nowIso } = require('../utils/dateUtils');

function createCollectionRepository(fileName) {
  async function findByUser(userId) {
    const all = await jsonRepository.readAll(fileName);
    return all.filter((row) => row.userId === userId);
  }

  async function findById(userId, id) {
    const all = await jsonRepository.readAll(fileName);
    return all.find((row) => row.id === id && row.userId === userId) || null;
  }

  async function findByClientId(userId, clientId) {
    if (!clientId) return null;
    const all = await jsonRepository.readAll(fileName);
    return all.find((row) => row.userId === userId && row.clientId === clientId) || null;
  }

  async function create(userId, data) {
    const all = await jsonRepository.readAll(fileName);
    const timestamp = nowIso();
    const record = {
      id: uuidv4(),
      userId,
      ...data,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    all.push(record);
    await jsonRepository.writeAll(fileName, all);
    return record;
  }

  async function update(userId, id, patch) {
    const all = await jsonRepository.readAll(fileName);
    const index = all.findIndex((row) => row.id === id && row.userId === userId);
    if (index === -1) return null;
    const { userId: _ignored, id: _ignoredId, ...safePatch } = patch;
    all[index] = { ...all[index], ...safePatch, updatedAt: nowIso() };
    await jsonRepository.writeAll(fileName, all);
    return all[index];
  }

  async function remove(userId, id) {
    const all = await jsonRepository.readAll(fileName);
    const index = all.findIndex((row) => row.id === id && row.userId === userId);
    if (index === -1) return false;
    all.splice(index, 1);
    await jsonRepository.writeAll(fileName, all);
    return true;
  }
  return { findByUser, findById, findByClientId, create, update, remove, fileName };
}

module.exports = { createCollectionRepository };
