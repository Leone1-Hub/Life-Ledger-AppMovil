const express = require('express');
const incomeController = require('../controllers/incomeController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');
const { createIncomeSchema, updateIncomeSchema } = require('../validators/incomeSchemas');

const router = express.Router();
router.use(authMiddleware);

router.get('/', incomeController.list);
router.get('/:id', incomeController.getOne);
router.post('/', validateBody(createIncomeSchema), incomeController.create);
router.put('/:id', validateBody(updateIncomeSchema), incomeController.update);
router.delete('/:id', incomeController.remove);

module.exports = router;
