const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const friendController = require('../controllers/friendController');

const router = express.Router();

router.use(authMiddleware);
router.get('/friends', friendController.list);

module.exports = router;
