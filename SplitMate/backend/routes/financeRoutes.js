
const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const financeController = require('../controllers/financeController');

const router = express.Router();

// Protect all finance routes
router.use(authMiddleware);

// Dashboard summary
router.get(
  '/dashboard/summary',
  financeController.dashboard
);

// Group balances
router.get(
  '/:groupId/balances',
  financeController.balances
);

// Record a settlement
router.post(
  '/:groupId/settlements',
  financeController.settle
);

// Download group expense report
router.get(
  '/:groupId/report.pdf',
  financeController.pdf
);

module.exports = router;
