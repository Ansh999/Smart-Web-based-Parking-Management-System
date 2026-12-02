const pool = require('../config/database');
const { validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');

const generateBookingRef = () => {
  return 'BK-' + uuidv4().substring(0, 8).toUpperCase();
};

const createBooking = async (req, res) => {
  const client = await pool.connect();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { slot_id, vehicle_number, start_time, end_time } = req.body;
    const userId = req.user.id;

    // Validate times
    const startDate = new Date(start_time);
    const endDate = new Date(end_time);
    if (endDate <= startDate) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }
    if (startDate < new Date(Date.now() - 5 * 60000)) {
      return res.status(400).json({ error: 'Start time cannot be in the past' });
    }

    await client.query('BEGIN');

    // Lock the slot row to prevent concurrent bookings
    const slotResult = await client.query(
      `SELECT ps.*, pl.hourly_rate, pl.name as location_name
       FROM parking_slots ps
       JOIN parking_locations pl ON ps.location_id = pl.id
       WHERE ps.id = $1 FOR UPDATE`,
      [slot_id]
    );

    if (slotResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Parking slot not found' });
    }

    const slot = slotResult.rows[0];
    if (slot.status === 'maintenance') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'This slot is under maintenance' });
    }

    // Check for overlapping active bookings
    const overlapResult = await client.query(
      `SELECT id FROM bookings
       WHERE slot_id = $1
       AND booking_status = 'active'
       AND start_time < $3
       AND end_time > $2`,
      [slot_id, start_time, end_time]
    );

    if (overlapResult.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'This slot is already booked for the selected time period' });
    }

    // Calculate total amount
    const hours = Math.ceil((endDate - startDate) / (1000 * 60 * 60));
    const totalAmount = (hours * parseFloat(slot.hourly_rate)).toFixed(2);

    const bookingRef = generateBookingRef();

    const bookingResult = await client.query(
      `INSERT INTO bookings (booking_reference, user_id, slot_id, vehicle_number, start_time, end_time, total_amount)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [bookingRef, userId, slot_id, vehicle_number.toUpperCase(), start_time, end_time, totalAmount]
    );

    // Update slot status to reserved
    await client.query(
      "UPDATE parking_slots SET status = 'reserved', updated_at = NOW() WHERE id = $1",
      [slot_id]
    );

    await client.query('COMMIT');

    const booking = bookingResult.rows[0];
    booking.location_name = slot.location_name;
    booking.slot_number = slot.slot_number;
    booking.floor_number = slot.floor_number;
    booking.hourly_rate = slot.hourly_rate;

    res.status(201).json({
      message: 'Booking created successfully',
      booking,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23P01') {
      return res.status(409).json({ error: 'This slot is already booked for the selected time period (constraint)' });
    }
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  } finally {
    client.release();
  }
};

const getMyBookings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, ps.slot_number, ps.floor_number, ps.vehicle_type,
              pl.name as location_name, pl.address as location_address, pl.hourly_rate
       FROM bookings b
       JOIN parking_slots ps ON b.slot_id = ps.id
       JOIN parking_locations pl ON ps.location_id = pl.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json({ bookings: result.rows });
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT b.*, ps.slot_number, ps.floor_number, ps.vehicle_type,
              pl.name as location_name, pl.address as location_address, pl.hourly_rate
       FROM bookings b
       JOIN parking_slots ps ON b.slot_id = ps.id
       JOIN parking_locations pl ON ps.location_id = pl.id
       WHERE b.id = $1 AND (b.user_id = $2 OR $3 = 'ADMIN')`,
      [id, req.user.id, req.user.role]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json({ booking: result.rows[0] });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
};

const cancelBooking = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;

    await client.query('BEGIN');

    const bookingResult = await client.query(
      `SELECT * FROM bookings WHERE id = $1 AND (user_id = $2 OR $3 = 'ADMIN') FOR UPDATE`,
      [id, req.user.id, req.user.role]
    );

    if (bookingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];
    if (booking.booking_status !== 'active') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Only active bookings can be cancelled' });
    }

    // Cancel the booking
    await client.query(
      "UPDATE bookings SET booking_status = 'cancelled', payment_status = 'refunded', updated_at = NOW() WHERE id = $1",
      [id]
    );

    // Check if slot has other active bookings
    const otherBookings = await client.query(
      "SELECT id FROM bookings WHERE slot_id = $1 AND booking_status = 'active' AND id != $2",
      [booking.slot_id, id]
    );

    if (otherBookings.rows.length === 0) {
      // No other active bookings, set slot to available
      await client.query(
        "UPDATE parking_slots SET status = 'available', updated_at = NOW() WHERE id = $1",
        [booking.slot_id]
      );
    }

    // Refund payment if exists
    await client.query(
      "UPDATE payments SET payment_status = 'refunded', updated_at = NOW() WHERE booking_id = $1",
      [id]
    );

    await client.query('COMMIT');

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Cancel booking error:', error);
    res.status(500).json({ error: 'Failed to cancel booking' });
  } finally {
    client.release();
  }
};

module.exports = { createBooking, getMyBookings, getBookingById, cancelBooking };
