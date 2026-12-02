const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const simulatePayment = async (req, res) => {
  const client = await pool.connect();
  try {
    const { booking_id, payment_method = 'credit_card' } = req.body;

    if (!booking_id) {
      return res.status(400).json({ error: 'Booking ID is required' });
    }

    await client.query('BEGIN');

    // Get booking
    const bookingResult = await client.query(
      `SELECT b.* FROM bookings b WHERE b.id = $1 AND (b.user_id = $2 OR $3 = 'ADMIN') FOR UPDATE`,
      [booking_id, req.user.id, req.user.role]
    );

    if (bookingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];
    if (booking.payment_status === 'completed') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Payment already completed for this booking' });
    }

    if (booking.booking_status !== 'active') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Cannot process payment for cancelled booking' });
    }

    const transactionRef = 'TXN-' + uuidv4().substring(0, 12).toUpperCase();

    // Create payment record
    const paymentResult = await client.query(
      `INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_reference)
       VALUES ($1, $2, $3, 'completed', $4) RETURNING *`,
      [booking_id, booking.total_amount, payment_method, transactionRef]
    );

    // Update booking payment status
    await client.query(
      "UPDATE bookings SET payment_status = 'completed', updated_at = NOW() WHERE id = $1",
      [booking_id]
    );

    // Update slot to occupied
    await client.query(
      "UPDATE parking_slots SET status = 'occupied', updated_at = NOW() WHERE id = $1",
      [booking.slot_id]
    );

    await client.query('COMMIT');

    res.json({
      message: 'Payment processed successfully',
      payment: paymentResult.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Payment simulation error:', error);
    res.status(500).json({ error: 'Payment processing failed' });
  } finally {
    client.release();
  }
};

const getPaymentByBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const result = await pool.query(
      `SELECT p.*, b.booking_reference
       FROM payments p
       JOIN bookings b ON p.booking_id = b.id
       WHERE p.booking_id = $1 AND (b.user_id = $2 OR $3 = 'ADMIN')`,
      [bookingId, req.user.id, req.user.role]
    );
    res.json({ payments: result.rows });
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({ error: 'Failed to fetch payment details' });
  }
};

module.exports = { simulatePayment, getPaymentByBooking };
