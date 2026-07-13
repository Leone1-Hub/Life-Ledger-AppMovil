const expenseRepository = require('../repositories/expenseRepository');
const receiptService = require('./receiptService');
const { toMonthKey } = require('../utils/dateUtils');
const ApiError = require('../utils/ApiError');

function applyFilters(rows, { month, category, currency }) {
  return rows.filter((row) => {
    if (month && toMonthKey(row.date) !== month) return false;
    if (category && row.category !== category) return false;
    if (currency && row.currency !== currency) return false;
    return true;
  });
}

function paginate(rows, page, limit) {
  const total = rows.length;
  const start = (page - 1) * limit;
  const items = rows.slice(start, start + limit);
  return { items, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) };
}

async function list(userId, query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(query.limit) || 50));
  const rows = await expenseRepository.findByUser(userId);
  const filtered = applyFilters(rows, query)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return paginate(filtered, page, limit);
}

async function getById(userId, id) {
  const expense = await expenseRepository.findById(userId, id);
  if (!expense) throw ApiError.notFound('Expense not found');
  return expense;
}

async function create(userId, data) {
  if (data.clientId) {
    const existing = await expenseRepository.findByClientId(userId, data.clientId);
    if (existing) return existing;
  }
  return expenseRepository.create(userId, { receiptUrl: null, ...data });
}

async function update(userId, id, patch) {
  const updated = await expenseRepository.update(userId, id, patch);
  if (!updated) throw ApiError.notFound('Expense not found');
  return updated;
}

async function remove(userId, id) {
  const expense = await expenseRepository.findById(userId, id);
  if (!expense) throw ApiError.notFound('Expense not found');
  if (expense.receiptUrl) {
    await receiptService.deleteReceiptByUrl(expense.receiptUrl);
  }
  await expenseRepository.remove(userId, id);
}

async function attachReceipt(userId, id, file) {
  const expense = await expenseRepository.findById(userId, id);
  if (!expense) throw ApiError.notFound('Expense not found');
  if (expense.receiptUrl) {
    await receiptService.deleteReceiptByUrl(expense.receiptUrl);
  }
  const receiptUrl = receiptService.buildReceiptUrl(file.filename);
  return expenseRepository.update(userId, id, { receiptUrl });
}

async function removeReceipt(userId, id) {
  const expense = await expenseRepository.findById(userId, id);
  if (!expense) throw ApiError.notFound('Expense not found');
  if (expense.receiptUrl) {
    await receiptService.deleteReceiptByUrl(expense.receiptUrl);
  }
  return expenseRepository.update(userId, id, { receiptUrl: null });
}

module.exports = { list, getById, create, update, remove, attachReceipt, removeReceipt };
