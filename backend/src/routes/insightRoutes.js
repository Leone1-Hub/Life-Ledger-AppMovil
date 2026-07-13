const express = require('express');
const insightController = require('../controllers/insightController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateQuery } = require('../middleware/validateMiddleware');
const { monthQuerySchema } = require('../validators/reportSchemas');

const router = express.Router();
router.use(authMiddleware);

router.get('/', validateQuery(monthQuerySchema), insightController.getInsights);

module.exports = router;
