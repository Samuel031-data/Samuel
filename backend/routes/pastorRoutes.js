const express = require('express');
const { getStats, getReports } = require('../controllers/pastorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);
router.use(authorize('Pastor'));

router.get('/stats', getStats);
router.get('/reports', getReports);

module.exports = router;