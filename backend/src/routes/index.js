// Mounts every feature router under /api and exposes the health check.

const express = require('express');
const { sendSuccess } = require('../utils/responseUtils');

const authRoutes = require('./authRoutes');
const profileRoutes = require('./profileRoutes');
const expenseRoutes = require('./expenseRoutes');
const incomeRoutes = require('./incomeRoutes');
const eventRoutes = require('./eventRoutes');
const reportRoutes = require('./reportRoutes');
const insightRoutes = require('./insightRoutes');
const exchangeRateRoutes = require('./exchangeRateRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  sendSuccess(res, 200, {
    status: 'ok',
    service: 'life-ledger-api',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/expenses', expenseRoutes);
router.use('/incomes', incomeRoutes);
router.use('/events', eventRoutes);
router.use('/reports', reportRoutes);
router.use('/insights', insightRoutes);
router.use('/exchange-rates', exchangeRateRoutes);

module.exports = router;
