const pool = require('../config/database');

const getDashboard = async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM parking_slots) as total_slots,
        (SELECT COUNT(*) FROM parking_slots WHERE status = 'available') as available_slots,
        (SELECT COUNT(*) FROM parking_slots WHERE status = 'occupied') as occupied_slots,
        (SELECT COUNT(*) FROM parking_slots WHERE status = 'reserved') as reserved_slots,
        (SELECT COUNT(*) FROM parking_slots WHERE status = 'maintenance') as maintenance_slots,
        (SELECT COUNT(*) FROM bookings WHERE booking_status = 'active') as active_bookings,
        (SELECT COUNT(*) FROM bookings) as total_bookings,
        (SELECT COUNT(*) FROM users WHERE role = 'USER') as total_users,
        (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE payment_status = 'completed') as total_revenue,
        (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE booking_status = 'active') as pending_revenue
    `);

    const recentBookings = await pool.query(`
      SELECT b.*, u.name as user_name, u.email as user_email,
             ps.slot_number, pl.name as location_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN parking_slots ps ON b.slot_id = ps.id
      JOIN parking_locations pl ON ps.location_id = pl.id
      ORDER BY b.created_at DESC
      LIMIT 10
    `);

    res.json({
      stats: stats.rows[0],
      recentBookings: recentBookings.rows,
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT b.*, u.name as user_name, u.email as user_email,
             ps.slot_number, ps.floor_number, ps.vehicle_type,
             pl.name as location_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN parking_slots ps ON b.slot_id = ps.id
      JOIN parking_locations pl ON ps.location_id = pl.id
    `;
    const params = [];
    let paramCount = 0;

    if (status) {
      paramCount++;
      query += ` WHERE b.booking_status = $${paramCount}`;
      params.push(status);
    }

    query += ' ORDER BY b.created_at DESC';
    paramCount++;
    query += ` LIMIT $${paramCount}`;
    params.push(parseInt(limit));
    paramCount++;
    query += ` OFFSET $${paramCount}`;
    params.push(parseInt(offset));

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM bookings';
    const countParams = [];
    if (status) {
      countQuery += ' WHERE booking_status = $1';
      countParams.push(status);
    }
    const countResult = await pool.query(countQuery, countParams);

    res.json({
      bookings: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit),
    });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, role, created_at,
              (SELECT COUNT(*) FROM bookings WHERE user_id = users.id) as total_bookings
       FROM users ORDER BY created_at DESC`
    );
    res.json({ users: result.rows });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

const getRevenue = async (req, res) => {
  try {
    const totalRevenue = await pool.query(
      "SELECT COALESCE(SUM(total_amount), 0) as total FROM bookings WHERE payment_status = 'completed'"
    );

    const monthlyRevenue = await pool.query(`
      SELECT
        TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') as month,
        SUM(total_amount) as revenue,
        COUNT(*) as bookings
      FROM bookings
      WHERE payment_status = 'completed'
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month DESC
      LIMIT 12
    `);

    const revenueByLocation = await pool.query(`
      SELECT pl.name as location_name,
             COALESCE(SUM(b.total_amount), 0) as revenue,
             COUNT(b.id) as bookings
      FROM parking_locations pl
      LEFT JOIN parking_slots ps ON ps.location_id = pl.id
      LEFT JOIN bookings b ON b.slot_id = ps.id AND b.payment_status = 'completed'
      GROUP BY pl.id, pl.name
      ORDER BY revenue DESC
    `);

    res.json({
      totalRevenue: totalRevenue.rows[0].total,
      monthlyRevenue: monthlyRevenue.rows,
      revenueByLocation: revenueByLocation.rows,
    });
  } catch (error) {
    console.error('Get revenue error:', error);
    res.status(500).json({ error: 'Failed to fetch revenue data' });
  }
};

module.exports = { getDashboard, getAllBookings, getAllUsers, getRevenue };
