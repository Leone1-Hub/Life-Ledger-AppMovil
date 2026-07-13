const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseUtils');
const expenseService = require('../services/expenseService');
const ApiError = require('../utils/ApiError');

const list = asyncHandler(async (req, res) => {
  const result = await expenseService.list(req.user.id, req.query);
  sendSuccess(res, 200, result);
});

const getOne = asyncHandler(async (req, res) => {
  const expense = await expenseService.getById(req.user.id, req.params.id);
  sendSuccess(res, 200, { expense });
});

const create = asyncHandler(async (req, res) => {
  const expense = await expenseService.create(req.user.id, req.body);
  sendSuccess(res, 201, { expense }, 'Expense created');
});

const update = asyncHandler(async (req, res) => {
  const expense = await expenseService.update(req.user.id, req.params.id, req.body);
  sendSuccess(res, 200, { expense }, 'Expense updated');
});

const remove = asyncHandler(async (req, res) => {
  await expenseService.remove(req.user.id, req.params.id);
  res.status(204).send();
});

const uploadReceipt = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('No receipt image uploaded (field name must be "receipt")');
  }
  const expense = await expenseService.attachReceipt(req.user.id, req.params.id, req.file);
  sendSuccess(res, 201, { expense }, 'Receipt uploaded');
});

const deleteReceipt = asyncHandler(async (req, res) => {
  const expense = await expenseService.removeReceipt(req.user.id, req.params.id);
  sendSuccess(res, 200, { expense }, 'Receipt removed');
});

module.exports = { list, getOne, create, update, remove, uploadReceipt, deleteReceipt };
