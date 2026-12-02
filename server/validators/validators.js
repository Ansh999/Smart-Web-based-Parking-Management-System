const { body, param, query } = require('express-validator');

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').optional().trim().isLength({ min: 10, max: 20 }),
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const bookingValidation = [
  body('slot_id').isInt({ min: 1 }).withMessage('Valid slot ID is required'),
  body('vehicle_number').trim().notEmpty().withMessage('Vehicle number is required'),
  body('start_time').isISO8601().withMessage('Valid start time is required'),
  body('end_time').isISO8601().withMessage('Valid end time is required'),
];

const locationValidation = [
  body('name').trim().notEmpty().withMessage('Location name is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('total_slots').isInt({ min: 0 }).withMessage('Total slots must be a non-negative integer'),
  body('hourly_rate').isFloat({ min: 0 }).withMessage('Hourly rate must be a non-negative number'),
];

const slotValidation = [
  body('location_id').isInt({ min: 1 }).withMessage('Valid location ID is required'),
  body('slot_number').trim().notEmpty().withMessage('Slot number is required'),
  body('floor_number').isInt({ min: 1 }).withMessage('Floor number must be a positive integer'),
  body('vehicle_type').isIn(['two-wheeler', 'four-wheeler']).withMessage('Vehicle type must be two-wheeler or four-wheeler'),
];

module.exports = {
  registerValidation,
  loginValidation,
  bookingValidation,
  locationValidation,
  slotValidation,
};
