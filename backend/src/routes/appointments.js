const express = require('express');
const { getAvailableSlots, createAppointment, cancelAppointment, getUserAppointments } = require('../controllers/appointmentController');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/slots', getAvailableSlots);
router.get('/my-appointments', authenticate, getUserAppointments);
router.post('/', authenticate, createAppointment);
router.put('/:id/cancel', authenticate, cancelAppointment);

module.exports = router;