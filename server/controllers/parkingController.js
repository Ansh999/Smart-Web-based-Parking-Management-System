const pool = require('../config/database');
const { validationResult } = require('express-validator');

const getLocations = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT pl.*,
        (SELECT COUNT(*) FROM parking_slots ps WHERE ps.location_id = pl.id AND ps.status = 'available') as available_slots,
        (SELECT COUNT(*) FROM parking_slots ps WHERE ps.location_id = pl.id AND ps.status = 'occupied') as occupied_slots
      FROM parking_locations pl
      WHERE pl.is_active = true
      ORDER BY pl.name
    `);
    res.json({ locations: result.rows });
  } catch (error) {
    console.error('Get locations error:', error);
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
};

const getLocationSlots = async (req, res) => {
  try {
    const { id } = req.params;
    const { vehicle_type, floor_number } = req.query;

    let query = `
      SELECT ps.*, pl.name as location_name, pl.hourly_rate
      FROM parking_slots ps
      JOIN parking_locations pl ON ps.location_id = pl.id
      WHERE ps.location_id = $1
    `;
    const params = [id];
    let paramCount = 1;

    if (vehicle_type) {
      paramCount++;
      query += ` AND ps.vehicle_type = $${paramCount}`;
      params.push(vehicle_type);
    }
    if (floor_number) {
      paramCount++;
      query += ` AND ps.floor_number = $${paramCount}`;
      params.push(parseInt(floor_number));
    }

    query += ' ORDER BY ps.floor_number, ps.slot_number';

    const result = await pool.query(query, params);

    // Get location info
    const locationResult = await pool.query('SELECT * FROM parking_locations WHERE id = $1', [id]);
    if (locationResult.rows.length === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }

    res.json({
      location: locationResult.rows[0],
      slots: result.rows,
    });
  } catch (error) {
    console.error('Get location slots error:', error);
    res.status(500).json({ error: 'Failed to fetch slots' });
  }
};

const getAvailableSlots = async (req, res) => {
  try {
    const { location_id, vehicle_type, start_time, end_time } = req.query;

    let query = `
      SELECT ps.*, pl.name as location_name, pl.hourly_rate
      FROM parking_slots ps
      JOIN parking_locations pl ON ps.location_id = pl.id
      WHERE ps.status != 'maintenance'
    `;
    const params = [];
    let paramCount = 0;

    if (location_id) {
      paramCount++;
      query += ` AND ps.location_id = $${paramCount}`;
      params.push(parseInt(location_id));
    }
    if (vehicle_type) {
      paramCount++;
      query += ` AND ps.vehicle_type = $${paramCount}`;
      params.push(vehicle_type);
    }

    // Check for time-based availability
    if (start_time && end_time) {
      paramCount++;
      const startParam = paramCount;
      paramCount++;
      const endParam = paramCount;
      query += ` AND ps.id NOT IN (
        SELECT b.slot_id FROM bookings b
        WHERE b.booking_status = 'active'
        AND b.start_time < $${endParam}
        AND b.end_time > $${startParam}
      )`;
      params.push(start_time, end_time);
    } else {
      query += ` AND ps.status = 'available'`;
    }

    query += ' ORDER BY ps.location_id, ps.floor_number, ps.slot_number';

    const result = await pool.query(query, params);
    res.json({ slots: result.rows });
  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({ error: 'Failed to fetch available slots' });
  }
};

const createLocation = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, address, total_slots, hourly_rate } = req.body;
    const result = await pool.query(
      'INSERT INTO parking_locations (name, address, total_slots, hourly_rate) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, address, total_slots || 0, hourly_rate]
    );
    res.status(201).json({ message: 'Location created', location: result.rows[0] });
  } catch (error) {
    console.error('Create location error:', error);
    res.status(500).json({ error: 'Failed to create location' });
  }
};

const updateLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, hourly_rate, is_active } = req.body;
    const result = await pool.query(
      `UPDATE parking_locations
       SET name = COALESCE($1, name), address = COALESCE($2, address),
           hourly_rate = COALESCE($3, hourly_rate), is_active = COALESCE($4, is_active),
           updated_at = NOW()
       WHERE id = $5 RETURNING *`,
      [name, address, hourly_rate, is_active, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }
    res.json({ message: 'Location updated', location: result.rows[0] });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Failed to update location' });
  }
};

const deleteLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM parking_locations WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }
    res.json({ message: 'Location deleted' });
  } catch (error) {
    console.error('Delete location error:', error);
    res.status(500).json({ error: 'Failed to delete location' });
  }
};

const createSlot = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { location_id, slot_number, floor_number, vehicle_type } = req.body;
    const result = await pool.query(
      'INSERT INTO parking_slots (location_id, slot_number, floor_number, vehicle_type) VALUES ($1, $2, $3, $4) RETURNING *',
      [location_id, slot_number, floor_number, vehicle_type]
    );

    // Update total_slots count
    await pool.query(
      'UPDATE parking_locations SET total_slots = (SELECT COUNT(*) FROM parking_slots WHERE location_id = $1) WHERE id = $1',
      [location_id]
    );

    res.status(201).json({ message: 'Slot created', slot: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Slot number already exists at this location' });
    }
    console.error('Create slot error:', error);
    res.status(500).json({ error: 'Failed to create slot' });
  }
};

const updateSlot = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, vehicle_type } = req.body;
    const result = await pool.query(
      `UPDATE parking_slots
       SET status = COALESCE($1, status), vehicle_type = COALESCE($2, vehicle_type), updated_at = NOW()
       WHERE id = $3 RETURNING *`,
      [status, vehicle_type, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Slot not found' });
    }
    res.json({ message: 'Slot updated', slot: result.rows[0] });
  } catch (error) {
    console.error('Update slot error:', error);
    res.status(500).json({ error: 'Failed to update slot' });
  }
};

const deleteSlot = async (req, res) => {
  try {
    const { id } = req.params;
    const slot = await pool.query('SELECT location_id FROM parking_slots WHERE id = $1', [id]);
    const result = await pool.query('DELETE FROM parking_slots WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Slot not found' });
    }
    if (slot.rows.length > 0) {
      await pool.query(
        'UPDATE parking_locations SET total_slots = (SELECT COUNT(*) FROM parking_slots WHERE location_id = $1) WHERE id = $1',
        [slot.rows[0].location_id]
      );
    }
    res.json({ message: 'Slot deleted' });
  } catch (error) {
    console.error('Delete slot error:', error);
    res.status(500).json({ error: 'Failed to delete slot' });
  }
};

module.exports = {
  getLocations, getLocationSlots, getAvailableSlots,
  createLocation, updateLocation, deleteLocation,
  createSlot, updateSlot, deleteSlot,
};
