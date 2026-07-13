const eventRepository = require('../repositories/eventRepository');
const { toMonthKey } = require('../utils/dateUtils');
const ApiError = require('../utils/ApiError');

async function list(userId, query = {}) {
  const rows = await eventRepository.findByUser(userId);
  const filtered = query.month
    ? rows.filter((row) => toMonthKey(row.date) === query.month)
    : rows;
  const sorted = filtered.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return { items: sorted, total: sorted.length };
}

async function getById(userId, id) {
  const event = await eventRepository.findById(userId, id);
  if (!event) throw ApiError.notFound('Event not found');
  return event;
}

async function create(userId, data) {
  if (data.clientId) {
    const existing = await eventRepository.findByClientId(userId, data.clientId);
    if (existing) return existing;
  }
  return eventRepository.create(userId, data);
}

async function update(userId, id, patch) {
  const updated = await eventRepository.update(userId, id, patch);
  if (!updated) throw ApiError.notFound('Event not found');
  return updated;
}

async function remove(userId, id) {
  const event = await eventRepository.findById(userId, id);
  if (!event) throw ApiError.notFound('Event not found');
  await eventRepository.remove(userId, id);
  return { notificationId: event.notificationId || null };
}

module.exports = { list, getById, create, update, remove };
