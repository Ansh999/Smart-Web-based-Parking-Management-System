const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, getBookingById, cancelBooking } = require('../controllers/bookingController');
const { authenticate } = require('../middleware/auth');
const { bookingValidation } = require('../validators/validators');

router.post('/', authenticate, bookingValidation, createBooking);
router.get('/my-bookings', authenticate, getMyBookings);
router.get('/:id', authenticate, getBookingById);
router.put('/:id/cancel', authenticate, cancelBooking);

module.exports = router;
