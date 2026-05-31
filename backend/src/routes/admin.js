const express = require('express');
const { authenticate, isAdmin } = require('../middleware/auth');
const { getDashboardStats, updateSchedule } = require('../controllers/adminController');
const router = express.Router();

router.get('/stats', authenticate, isAdmin, getDashboardStats);
router.put('/schedule', authenticate, isAdmin, updateSchedule);

module.exports = router;