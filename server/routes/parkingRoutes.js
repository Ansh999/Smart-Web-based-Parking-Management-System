const express = require('express');
const router = express.Router();
const {
  getLocations, getLocationSlots, getAvailableSlots,
  createLocation, updateLocation, deleteLocation,
  createSlot, updateSlot, deleteSlot,
} = require('../controllers/parkingController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { locationValidation, slotValidation } = require('../validators/validators');

// Public routes (authenticated)
router.get('/locations', authenticate, getLocations);
router.get('/locations/:id/slots', authenticate, getLocationSlots);
router.get('/available-slots', authenticate, getAvailableSlots);

// Admin routes
router.post('/locations', authenticate, authorizeAdmin, locationValidation, createLocation);
router.put('/locations/:id', authenticate, authorizeAdmin, updateLocation);
router.delete('/locations/:id', authenticate, authorizeAdmin, deleteLocation);
router.post('/slots', authenticate, authorizeAdmin, slotValidation, createSlot);
router.put('/slots/:id', authenticate, authorizeAdmin, updateSlot);
router.delete('/slots/:id', authenticate, authorizeAdmin, deleteSlot);

module.exports = router;
