const express = require('express');
const router = express.Router();
const {
  createReport,
  getReports,
  getMyReports,
  getReportById,
  updateReport,
  deleteReport,
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { validateReport } = require('../middleware/validatorMiddleware');

// Report routes
router.post('/', protect, upload.array('media', 6), validateReport, createReport);
router.get('/', getReports);
router.get('/user/my-reports', protect, getMyReports);
router.get('/:id', getReportById);
router.put('/:id', protect, upload.array('media', 6), updateReport);
router.delete('/:id', protect, deleteReport);

module.exports = router;
