const express = require('express');
const expenseController = require('../controllers/expenseController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');
const { uploadReceipt } = require('../middleware/uploadMiddleware');
const { createExpenseSchema, updateExpenseSchema } = require('../validators/expenseSchemas');

const router = express.Router();
router.use(authMiddleware);

router.get('/', expenseController.list);
router.get('/:id', expenseController.getOne);
router.post('/', validateBody(createExpenseSchema), expenseController.create);
router.put('/:id', validateBody(updateExpenseSchema), expenseController.update);
router.delete('/:id', expenseController.remove);

router.post('/:id/receipt', (req, res, next) => {
  uploadReceipt(req, res, (err) => (err ? next(err) : next()));
}, expenseController.uploadReceipt);
router.delete('/:id/receipt', expenseController.deleteReceipt);

module.exports = router;
