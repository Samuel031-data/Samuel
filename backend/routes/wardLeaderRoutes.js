const express = require('express');
const { submitReport, getMyReports, getMyPoints, getMyAttendance } = require('../controllers/wardLeaderController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);
router.use(authorize('Ward Leader', 'Admin Team', 'Pastor'));

router.route('/reports').post(submitReport).get(getMyReports);
router.get('/points', getMyPoints);
router.get('/attendance', getMyAttendance);

module.exports = router;