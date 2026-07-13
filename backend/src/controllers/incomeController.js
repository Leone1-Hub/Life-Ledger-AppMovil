const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseUtils');
const incomeService = require('../services/incomeService');

const list = asyncHandler(async (req, res) => {
  const result = await incomeService.list(req.user.id, req.query);
  sendSuccess(res, 200, result);
});

const getOne = asyncHandler(async (req, res) => {
  const income = await incomeService.getById(req.user.id, req.params.id);
  sendSuccess(res, 200, { income });
});

const create = asyncHandler(async (req, res) => {
  const income = await incomeService.create(req.user.id, req.body);
  sendSuccess(res, 201, { income }, 'Income created');
});

const update = asyncHandler(async (req, res) => {
  const income = await incomeService.update(req.user.id, req.params.id, req.body);
  sendSuccess(res, 200, { income }, 'Income updated');
});

const remove = asyncHandler(async (req, res) => {
  await incomeService.remove(req.user.id, req.params.id);
  res.status(204).send();
});

module.exports = { list, getOne, create, update, remove };
