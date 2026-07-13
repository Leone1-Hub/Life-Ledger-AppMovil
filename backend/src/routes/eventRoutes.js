const express = require('express');
const eventController = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');
const { createEventSchema, updateEventSchema } = require('../validators/eventSchemas');

const router = express.Router();
router.use(authMiddleware);

router.get('/', eventController.list);
router.get('/:id', eventController.getOne);
router.post('/', validateBody(createEventSchema), eventController.create);
router.put('/:id', validateBody(updateEventSchema), eventController.update);
router.delete('/:id', eventController.remove);

module.exports = router;
