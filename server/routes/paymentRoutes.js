const express = require('express');
const router = express.Router();
const { simulatePayment, getPaymentByBooking } = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

router.post('/simulate', authenticate, simulatePayment);
router.get('/:bookingId', authenticate, getPaymentByBooking);

module.exports = router;
