const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseUtils');
const insightService = require('../services/insightService');

const getInsights = asyncHandler(async (req, res) => {
  const data = await insightService.getInsights(req.user.id, req.validatedQuery?.month);
  sendSuccess(res, 200, data);
});

module.exports = { getInsights };
