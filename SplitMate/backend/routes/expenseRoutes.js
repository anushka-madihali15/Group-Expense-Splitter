const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const expenseController = require('../controllers/expenseController');

const router = express.Router();

router.use(authMiddleware);
router.post('/:groupId/expenses', expenseController.create);
router.delete('/:groupId/expenses/:expenseId', expenseController.remove);

module.exports = router;
