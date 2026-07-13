const express = require('express');
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateQuery } = require('../middleware/validateMiddleware');
const { monthQuerySchema, overviewQuerySchema, recentQuerySchema } = require('../validators/reportSchemas');

const router = express.Router();
router.use(authMiddleware);

router.get('/monthly', validateQuery(monthQuerySchema), reportController.monthly);
router.get('/categories', validateQuery(monthQuerySchema), reportController.categories);
router.get('/overview', validateQuery(overviewQuerySchema), reportController.overview);
router.get('/recent-transactions', validateQuery(recentQuerySchema), reportController.recentTransactions);

module.exports = router;
