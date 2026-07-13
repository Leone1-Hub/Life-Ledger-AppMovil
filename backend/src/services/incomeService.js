const incomeRepository = require('../repositories/incomeRepository');
const { toMonthKey } = require('../utils/dateUtils');
const ApiError = require('../utils/ApiError');

function applyFilters(rows, { month, source, currency }) {
  return rows.filter((row) => {
    if (month && toMonthKey(row.date) !== month) return false;
    if (source && row.source !== source) return false;
    if (currency && row.currency !== currency) return false;
    return true;
  });
}

async function list(userId, query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(query.limit) || 50));
  const rows = await incomeRepository.findByUser(userId);
  const filtered = applyFilters(rows, query)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const total = filtered.length;
  const start = (page - 1) * limit;
  return {
    items: filtered.slice(start, start + limit),
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

async function getById(userId, id) {
  const income = await incomeRepository.findById(userId, id);
  if (!income) throw ApiError.notFound('Income not found');
  return income;
}

async function create(userId, data) {
  if (data.clientId) {
    const existing = await incomeRepository.findByClientId(userId, data.clientId);
    if (existing) return existing;
  }
  return incomeRepository.create(userId, data);
}

async function update(userId, id, patch) {
  const updated = await incomeRepository.update(userId, id, patch);
  if (!updated) throw ApiError.notFound('Income not found');
  return updated;
}

async function remove(userId, id) {
  const ok = await incomeRepository.remove(userId, id);
  if (!ok) throw ApiError.notFound('Income not found');
}

module.exports = { list, getById, create, update, remove };
