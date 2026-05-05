const express = require('express');
const { getMembers, addMember, updateMember, deleteMember, markAttendance, assignPoints } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);
router.use(authorize('Admin Team', 'Pastor'));

router.route('/members').get(getMembers).post(addMember);
router.route('/members/:id').put(updateMember).delete(deleteMember);
router.post('/attendance', markAttendance);
router.post('/points', assignPoints);

module.exports = router;