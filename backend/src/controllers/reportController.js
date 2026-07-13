const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseUtils');
const reportService = require('../services/reportService');

const monthly = asyncHandler(async (req, res) => {
  const data = await reportService.monthly(req.user.id, req.validatedQuery?.month);
  sendSuccess(res, 200, data);
});

const categories = asyncHandler(async (req, res) => {
  const data = await reportService.categories(req.user.id, req.validatedQuery?.month);
  sendSuccess(res, 200, data);
});

const overview = asyncHandler(async (req, res) => {
  const data = await reportService.overview(req.user.id, req.validatedQuery?.range);
  sendSuccess(res, 200, data);
});

const recentTransactions = asyncHandler(async (req, res) => {
  const items = await reportService.recentTransactions(req.user.id, req.validatedQuery?.limit);
  sendSuccess(res, 200, { items });
});

module.exports = { monthly, categories, overview, recentTransactions };
