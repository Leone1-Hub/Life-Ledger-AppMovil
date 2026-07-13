const express = require('express');
const exchangeRateController = require('../controllers/exchangeRateController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authMiddleware);

router.get('/usd-pen', exchangeRateController.getUsdPen);

module.exports = router;
