const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseUtils');
const exchangeRateService = require('../services/exchangeRateService');
const ApiError = require('../utils/ApiError');

const getUsdPen = asyncHandler(async (req, res) => {
  const data = await exchangeRateService.getUsdPenRate();
  if (!data) {
    throw ApiError.internal('Exchange rate is temporarily unavailable');
  }
  sendSuccess(res, 200, data);
});

module.exports = { getUsdPen };
