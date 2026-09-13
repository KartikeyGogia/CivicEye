const express = require('express');
const router = express.Router();
const {
  getAllReports,
  updateReportStatus,
  getAnalytics,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateStatusUpdate } = require('../middleware/validatorMiddleware');

// All admin routes are protected and require 'admin' role
router.use(protect);
router.use(authorize('admin'));

router.get('/reports', getAllReports);
router.put('/reports/:id/status', validateStatusUpdate, updateReportStatus);
router.get('/analytics', getAnalytics);

module.exports = router;
