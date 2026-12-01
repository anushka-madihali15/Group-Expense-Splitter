const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const groupController = require('../controllers/groupController');

const router = express.Router();

router.use(authMiddleware);
router.get('/', groupController.list);
router.post('/', groupController.create);
router.get('/:groupId', groupController.details);

module.exports = router;
