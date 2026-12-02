const express = require('express');
const router = express.Router();
const { getDashboard, getAllBookings, getAllUsers, getRevenue } = require('../controllers/adminController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.use(authenticate, authorizeAdmin);

router.get('/dashboard', getDashboard);
router.get('/bookings', getAllBookings);
router.get('/users', getAllUsers);
router.get('/revenue', getRevenue);

module.exports = router;
