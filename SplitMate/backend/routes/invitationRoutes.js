const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const groupController = require('../controllers/groupController');

const router = express.Router();

router.use(authMiddleware);
router.get('/invitations/mine', groupController.myInvitations);
router.post('/:groupId/invitations', groupController.invite);
router.post('/invitations/:invitationId/respond', groupController.respondInvitation);

module.exports = router;
