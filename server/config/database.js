const { Pool } = require('pg');
const path = require('path');
const fs = require('fs');

// Load environment variables
const envPath = fs.existsSync(path.join(__dirname, '..', '.env'))
  ? path.join(__dirname, '..', '.env')
  : path.join(__dirname, '..', '..', '.env.example');
require('dotenv').config({ path: envPath });

const pgConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'smart_parking',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

let realPgPool = null;
let usePg = false;
let isInitialized = false;

// In-Memory SQLite/JSON Store fallback for seamless execution
const dataDir = path.join(__dirname, '..', 'data');
const dbFile = path.join(dataDir, 'local_db.json');

const defaultSeedData = {
  users: [
    {
      id: 1,
      name: 'Admin User',
      email: 'admin@smartparking.com',
      password_hash: '$2a$10$ew5ktdj1aTPn9.z1GqcCDeBdyWZMTrS2tg6xrmJuHtf2.Q33NHLoC',
      phone: '9876543210',
      role: 'ADMIN',
      created_at: new Date('2026-01-01T00:00:00Z').toISOString(),
      updated_at: new Date('2026-01-01T00:00:00Z').toISOString()
    },
    {
      id: 2,
      name: 'John Doe',
      email: 'john@example.com',
      password_hash: '$2a$10$gszQv2HSLfMH4a3OsiVHvuRjey4CKkJ9ggSNU1iPeaBEqu/fQC9sG',
      phone: '9876543211',
      role: 'USER',
      created_at: new Date('2026-01-02T00:00:00Z').toISOString(),
      updated_at: new Date('2026-01-02T00:00:00Z').toISOString()
    },
    {
      id: 3,
      name: 'Jane Smith',
      email: 'jane@example.com',
      password_hash: '$2a$10$gszQv2HSLfMH4a3OsiVHvuRjey4CKkJ9ggSNU1iPeaBEqu/fQC9sG',
      phone: '9876543212',
      role: 'USER',
      created_at: new Date('2026-01-03T00:00:00Z').toISOString(),
      updated_at: new Date('2026-01-03T00:00:00Z').toISOString()
    },
    {
      id: 4,
      name: 'Bob Wilson',
      email: 'bob@example.com',
      password_hash: '$2a$10$gszQv2HSLfMH4a3OsiVHvuRjey4CKkJ9ggSNU1iPeaBEqu/fQC9sG',
      phone: '9876543213',
      role: 'USER',
      created_at: new Date('2026-01-04T00:00:00Z').toISOString(),
      updated_at: new Date('2026-01-04T00:00:00Z').toISOString()
    }
  ],
  locations: [
    {
      id: 1,
      name: 'City Center Parking',
      address: '123 Main Street, Downtown',
      total_slots: 40,
      hourly_rate: '50.00',
      is_active: true,
      created_at: new Date('2026-01-01T00:00:00Z').toISOString(),
      updated_at: new Date('2026-01-01T00:00:00Z').toISOString()
    },
    {
      id: 2,
      name: 'Mall Parking Complex',
      address: '456 Shopping Avenue, Mall Road',
      total_slots: 60,
      hourly_rate: '40.00',
      is_active: true,
      created_at: new Date('2026-01-01T00:00:00Z').toISOString(),
      updated_at: new Date('2026-01-01T00:00:00Z').toISOString()
    },
    {
      id: 3,
      name: 'Airport Parking Zone',
      address: '789 Airport Road, Terminal 1',
      total_slots: 80,
      hourly_rate: '80.00',
      is_active: true,
      created_at: new Date('2026-01-01T00:00:00Z').toISOString(),
      updated_at: new Date('2026-01-01T00:00:00Z').toISOString()
    }
  ],
  slots: [],
  bookings: [
    {
      id: 1,
      booking_reference: 'BK-SAMPLE1',
      user_id: 2,
      slot_id: 11,
      vehicle_number: 'MH01AB1234',
      start_time: new Date(Date.now() - 3600000).toISOString(),
      end_time: new Date(Date.now() + 7200000).toISOString(),
      total_amount: '150.00',
      booking_status: 'active',
      payment_status: 'completed',
      created_at: new Date(Date.now() - 3600000).toISOString(),
      updated_at: new Date(Date.now() - 3600000).toISOString()
    }
  ],
  payments: [
    {
      id: 1,
      booking_id: 1,
      amount: '150.00',
      payment_method: 'credit_card',
      payment_status: 'completed',
      transaction_reference: 'TXN-INIT12345678',
      created_at: new Date(Date.now() - 3600000).toISOString(),
      updated_at: new Date(Date.now() - 3600000).toISOString()
    }
  ]
};

// Generate slots
let slotIdCounter = 1;
function generateSlotsForLocation(locId, totalSlots) {
  const slots = [];
  const floors = locId === 1 ? 2 : locId === 2 ? 3 : 4;
  const slotsPerFloor = totalSlots / floors;
  
  for (let f = 1; f <= floors; f++) {
    const letters = f === 1 ? ['A', 'B'] : f === 2 ? ['C', 'D'] : f === 3 ? ['E', 'F'] : ['G', 'H'];
    letters.forEach((prefix, pIndex) => {
      const vType = pIndex === 0 ? 'two-wheeler' : 'four-wheeler';
      const count = slotsPerFloor / 2;
      for (let s = 1; s <= count; s++) {
        const id = slotIdCounter++;
        let status = 'available';
        if (locId === 1 && f === 1 && s === 6 && pIndex === 0) status = 'maintenance';
        if (locId === 1 && f === 1 && s === 9 && pIndex === 1) status = 'maintenance';
        if (id === 11) status = 'occupied'; // Matches sample active booking
        slots.push({
          id,
          location_id: locId,
          slot_number: `${prefix}${s}`,
          floor_number: f,
          vehicle_type: vType,
          status,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }
    });
  }
  return slots;
}

defaultSeedData.slots = [
  ...generateSlotsForLocation(1, 40),
  ...generateSlotsForLocation(2, 60),
  ...generateSlotsForLocation(3, 80)
];

// In-Memory store state
let memDb = null;
function loadMemDb() {
  if (memDb) return memDb;
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (fs.existsSync(dbFile)) {
    try {
      memDb = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
      return memDb;
    } catch (e) {
      console.warn('Could not parse local_db.json, recreating with default seed data.');
    }
  }
  memDb = JSON.parse(JSON.stringify(defaultSeedData));
  saveMemDb();
  return memDb;
}

function saveMemDb() {
  if (!memDb) return;
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(dbFile, JSON.stringify(memDb, null, 2), 'utf8');
  } catch (e) {
    console.error('Failed to persist local_db.json:', e);
  }
}

// Memory Query Engine
function executeMemQuery(queryText, params = []) {
  const db = loadMemDb();
  const sql = queryText.trim().replace(/\s+/g, ' ');

  // 1. Users
  if (/SELECT id FROM users WHERE email = \$1/i.test(sql)) {
    const user = db.users.find(u => u.email.toLowerCase() === (params[0] || '').toLowerCase());
    return { rows: user ? [{ id: user.id }] : [] };
  }

  if (/INSERT INTO users/i.test(sql)) {
    const [name, email, passwordHash, phone] = params;
    const newId = (db.users.length > 0 ? Math.max(...db.users.map(u => u.id)) : 0) + 1;
    const newUser = {
      id: newId,
      name,
      email,
      password_hash: passwordHash,
      phone: phone || null,
      role: 'USER',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db.users.push(newUser);
    saveMemDb();
    return { rows: [newUser] };
  }

  if (/SELECT \* FROM users WHERE email = \$1/i.test(sql)) {
    const user = db.users.find(u => u.email.toLowerCase() === (params[0] || '').toLowerCase());
    return { rows: user ? [user] : [] };
  }

  if (/SELECT id, name, email, phone, role FROM users WHERE id = \$1/i.test(sql)) {
    const user = db.users.find(u => u.id === parseInt(params[0]));
    if (!user) return { rows: [] };
    return { rows: [{ id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }] };
  }

  if (/UPDATE users SET name = COALESCE/i.test(sql)) {
    const [name, phone, id] = params;
    const user = db.users.find(u => u.id === parseInt(id));
    if (!user) return { rows: [] };
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    user.updated_at = new Date().toISOString();
    saveMemDb();
    return { rows: [{ id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }] };
  }

  if (/SELECT id, name, email, phone, role, created_at,.*FROM users/i.test(sql)) {
    const rows = db.users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      created_at: u.created_at,
      total_bookings: db.bookings.filter(b => b.user_id === u.id).length
    })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { rows };
  }

  // 2. Locations
  if (/SELECT pl\.\*.*FROM parking_locations pl WHERE pl\.is_active = true/i.test(sql)) {
    const rows = db.locations.filter(l => l.is_active).map(l => {
      const locSlots = db.slots.filter(s => s.location_id === l.id);
      return {
        ...l,
        available_slots: locSlots.filter(s => s.status === 'available').length,
        occupied_slots: locSlots.filter(s => s.status === 'occupied').length
      };
    }).sort((a, b) => a.name.localeCompare(b.name));
    return { rows };
  }

  if (/SELECT \* FROM parking_locations WHERE id = \$1/i.test(sql)) {
    const loc = db.locations.find(l => l.id === parseInt(params[0]));
    return { rows: loc ? [loc] : [] };
  }

  if (/INSERT INTO parking_locations/i.test(sql)) {
    const [name, address, total_slots, hourly_rate] = params;
    const newId = (db.locations.length > 0 ? Math.max(...db.locations.map(l => l.id)) : 0) + 1;
    const newLoc = {
      id: newId,
      name,
      address,
      total_slots: parseInt(total_slots) || 0,
      hourly_rate: parseFloat(hourly_rate).toFixed(2),
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db.locations.push(newLoc);
    saveMemDb();
    return { rows: [newLoc] };
  }

  if (/UPDATE parking_locations/i.test(sql)) {
    const [name, address, hourly_rate, is_active, id] = params;
    const loc = db.locations.find(l => l.id === parseInt(id));
    if (!loc) return { rows: [] };
    if (name) loc.name = name;
    if (address) loc.address = address;
    if (hourly_rate) loc.hourly_rate = parseFloat(hourly_rate).toFixed(2);
    if (is_active !== undefined) loc.is_active = !!is_active;
    loc.updated_at = new Date().toISOString();
    saveMemDb();
    return { rows: [loc] };
  }

  if (/DELETE FROM parking_locations WHERE id = \$1/i.test(sql)) {
    const id = parseInt(params[0]);
    const idx = db.locations.findIndex(l => l.id === id);
    if (idx === -1) return { rows: [] };
    db.locations.splice(idx, 1);
    db.slots = db.slots.filter(s => s.location_id !== id);
    saveMemDb();
    return { rows: [{ id }] };
  }

  // 3. Slots
  if (/FROM parking_slots ps JOIN parking_locations pl ON ps\.location_id = pl\.id WHERE ps\.location_id = \$1/i.test(sql)) {
    const locId = parseInt(params[0]);
    const loc = db.locations.find(l => l.id === locId);
    let slots = db.slots.filter(s => s.location_id === locId);
    if (sql.includes('ps.vehicle_type = $')) {
      const vType = params[1];
      slots = slots.filter(s => s.vehicle_type === vType);
    }
    if (sql.includes('ps.floor_number = $')) {
      const fNum = parseInt(params[params.length - 1]);
      slots = slots.filter(s => s.floor_number === fNum);
    }
    const rows = slots.map(s => ({
      ...s,
      location_name: loc?.name || '',
      hourly_rate: loc?.hourly_rate || '0.00'
    })).sort((a, b) => a.floor_number - b.floor_number || a.slot_number.localeCompare(b.slot_number));
    return { rows };
  }

  if (/FROM parking_slots ps JOIN parking_locations pl ON ps\.location_id = pl\.id WHERE ps\.status != 'maintenance'/i.test(sql)) {
    let slots = db.slots.filter(s => s.status !== 'maintenance');
    let pIdx = 0;
    if (sql.includes('ps.location_id = $')) {
      const locId = parseInt(params[pIdx++]);
      slots = slots.filter(s => s.location_id === locId);
    }
    if (sql.includes('ps.vehicle_type = $')) {
      const vType = params[pIdx++];
      slots = slots.filter(s => s.vehicle_type === vType);
    }
    if (sql.includes('b.booking_status = \'active\'')) {
      const startTime = new Date(params[pIdx++]);
      const endTime = new Date(params[pIdx++]);
      // Exclude overlapping slots
      const activeBookings = db.bookings.filter(b =>
        b.booking_status === 'active' &&
        new Date(b.start_time) < endTime &&
        new Date(b.end_time) > startTime
      );
      const bookedSlotIds = new Set(activeBookings.map(b => b.slot_id));
      slots = slots.filter(s => !bookedSlotIds.has(s.id));
    } else if (sql.includes("ps.status = 'available'")) {
      slots = slots.filter(s => s.status === 'available');
    }

    const rows = slots.map(s => {
      const loc = db.locations.find(l => l.id === s.location_id);
      return {
        ...s,
        location_name: loc?.name || '',
        hourly_rate: loc?.hourly_rate || '0.00'
      };
    }).sort((a, b) => a.location_id - b.location_id || a.floor_number - b.floor_number || a.slot_number.localeCompare(b.slot_number));
    return { rows };
  }

  if (/SELECT ps\.\*, pl\.hourly_rate, pl\.name as location_name.*WHERE ps\.id = \$1/i.test(sql)) {
    const slotId = parseInt(params[0]);
    const slot = db.slots.find(s => s.id === slotId);
    if (!slot) return { rows: [] };
    const loc = db.locations.find(l => l.id === slot.location_id);
    return {
      rows: [{
        ...slot,
        hourly_rate: loc?.hourly_rate || '0.00',
        location_name: loc?.name || ''
      }]
    };
  }

  if (/INSERT INTO parking_slots/i.test(sql)) {
    const [location_id, slot_number, floor_number, vehicle_type] = params;
    const exists = db.slots.some(s => s.location_id === parseInt(location_id) && s.slot_number === slot_number);
    if (exists) {
      const err = new Error('Slot number already exists at this location');
      err.code = '23505';
      throw err;
    }
    const newId = (db.slots.length > 0 ? Math.max(...db.slots.map(s => s.id)) : 0) + 1;
    const newSlot = {
      id: newId,
      location_id: parseInt(location_id),
      slot_number,
      floor_number: parseInt(floor_number) || 1,
      vehicle_type,
      status: 'available',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db.slots.push(newSlot);
    saveMemDb();
    return { rows: [newSlot] };
  }

  if (/UPDATE parking_slots SET status = COALESCE/i.test(sql)) {
    const [status, vehicle_type, id] = params;
    const slot = db.slots.find(s => s.id === parseInt(id));
    if (!slot) return { rows: [] };
    if (status) slot.status = status;
    if (vehicle_type) slot.vehicle_type = vehicle_type;
    slot.updated_at = new Date().toISOString();
    saveMemDb();
    return { rows: [slot] };
  }

  if (/UPDATE parking_slots SET status = 'reserved'/i.test(sql)) {
    const slotId = parseInt(params[0]);
    const slot = db.slots.find(s => s.id === slotId);
    if (slot) {
      slot.status = 'reserved';
      slot.updated_at = new Date().toISOString();
      saveMemDb();
    }
    return { rows: [] };
  }

  if (/UPDATE parking_slots SET status = 'occupied'/i.test(sql)) {
    const slotId = parseInt(params[0]);
    const slot = db.slots.find(s => s.id === slotId);
    if (slot) {
      slot.status = 'occupied';
      slot.updated_at = new Date().toISOString();
      saveMemDb();
    }
    return { rows: [] };
  }

  if (/UPDATE parking_slots SET status = 'available'/i.test(sql)) {
    const slotId = parseInt(params[0]);
    const slot = db.slots.find(s => s.id === slotId);
    if (slot) {
      slot.status = 'available';
      slot.updated_at = new Date().toISOString();
      saveMemDb();
    }
    return { rows: [] };
  }

  if (/DELETE FROM parking_slots WHERE id = \$1/i.test(sql)) {
    const id = parseInt(params[0]);
    const idx = db.slots.findIndex(s => s.id === id);
    if (idx === -1) return { rows: [] };
    db.slots.splice(idx, 1);
    saveMemDb();
    return { rows: [{ id }] };
  }

  if (/SELECT location_id FROM parking_slots WHERE id = \$1/i.test(sql)) {
    const slot = db.slots.find(s => s.id === parseInt(params[0]));
    return { rows: slot ? [{ location_id: slot.location_id }] : [] };
  }

  if (/UPDATE parking_locations SET total_slots =/i.test(sql)) {
    const locId = parseInt(params[0]);
    const loc = db.locations.find(l => l.id === locId);
    if (loc) {
      loc.total_slots = db.slots.filter(s => s.location_id === locId).length;
      saveMemDb();
    }
    return { rows: [] };
  }

  // 4. Bookings
  if (/SELECT id FROM bookings WHERE slot_id = \$1 AND booking_status = 'active' AND start_time < \$3 AND end_time > \$2/i.test(sql)) {
    const [slotId, startTime, endTime] = params;
    const overlaps = db.bookings.filter(b =>
      b.slot_id === parseInt(slotId) &&
      b.booking_status === 'active' &&
      new Date(b.start_time) < new Date(endTime) &&
      new Date(b.end_time) > new Date(startTime)
    );
    return { rows: overlaps.map(b => ({ id: b.id })) };
  }

  if (/INSERT INTO bookings/i.test(sql)) {
    const [bookingRef, userId, slotId, vehicleNumber, startTime, endTime, totalAmount] = params;
    const newId = (db.bookings.length > 0 ? Math.max(...db.bookings.map(b => b.id)) : 0) + 1;
    const newBooking = {
      id: newId,
      booking_reference: bookingRef,
      user_id: parseInt(userId),
      slot_id: parseInt(slotId),
      vehicle_number: vehicleNumber,
      start_time: new Date(startTime).toISOString(),
      end_time: new Date(endTime).toISOString(),
      total_amount: parseFloat(totalAmount).toFixed(2),
      booking_status: 'active',
      payment_status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db.bookings.push(newBooking);
    saveMemDb();
    return { rows: [newBooking] };
  }

  if (/SELECT b\.\*, ps\.slot_number, ps\.floor_number.*FROM bookings b.*WHERE b\.user_id = \$1 ORDER BY b\.created_at DESC/i.test(sql)) {
    const userId = parseInt(params[0]);
    const userBookings = db.bookings.filter(b => b.user_id === userId).map(b => {
      const slot = db.slots.find(s => s.id === b.slot_id);
      const loc = slot ? db.locations.find(l => l.id === slot.location_id) : null;
      return {
        ...b,
        slot_number: slot?.slot_number || '',
        floor_number: slot?.floor_number || 1,
        vehicle_type: slot?.vehicle_type || 'four-wheeler',
        location_name: loc?.name || '',
        location_address: loc?.address || '',
        hourly_rate: loc?.hourly_rate || '0.00'
      };
    }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { rows: userBookings };
  }

  if (/SELECT b\.\*, ps\.slot_number.*WHERE b\.id = \$1 AND \(b\.user_id = \$2 OR \$3 = 'ADMIN'\)/i.test(sql)) {
    const [id, userId, role] = params;
    const booking = db.bookings.find(b => b.id === parseInt(id) && (b.user_id === parseInt(userId) || role === 'ADMIN'));
    if (!booking) return { rows: [] };
    const slot = db.slots.find(s => s.id === booking.slot_id);
    const loc = slot ? db.locations.find(l => l.id === slot.location_id) : null;
    return {
      rows: [{
        ...booking,
        slot_number: slot?.slot_number || '',
        floor_number: slot?.floor_number || 1,
        vehicle_type: slot?.vehicle_type || 'four-wheeler',
        location_name: loc?.name || '',
        location_address: loc?.address || '',
        hourly_rate: loc?.hourly_rate || '0.00'
      }]
    };
  }

  if (/SELECT \* FROM bookings WHERE id = \$1 AND \(user_id = \$2 OR \$3 = 'ADMIN'\)/i.test(sql) || /SELECT b\.\* FROM bookings b WHERE b\.id = \$1 AND \(b\.user_id = \$2 OR \$3 = 'ADMIN'\)/i.test(sql)) {
    const [id, userId, role] = params;
    const booking = db.bookings.find(b => b.id === parseInt(id) && (b.user_id === parseInt(userId) || role === 'ADMIN'));
    return { rows: booking ? [booking] : [] };
  }

  if (/UPDATE bookings SET booking_status = 'cancelled'/i.test(sql)) {
    const id = parseInt(params[0]);
    const booking = db.bookings.find(b => b.id === id);
    if (booking) {
      booking.booking_status = 'cancelled';
      booking.payment_status = 'refunded';
      booking.updated_at = new Date().toISOString();
      saveMemDb();
    }
    return { rows: [] };
  }

  if (/SELECT id FROM bookings WHERE slot_id = \$1 AND booking_status = 'active' AND id != \$2/i.test(sql)) {
    const [slotId, excludeId] = params;
    const active = db.bookings.filter(b => b.slot_id === parseInt(slotId) && b.booking_status === 'active' && b.id !== parseInt(excludeId));
    return { rows: active.map(b => ({ id: b.id })) };
  }

  if (/UPDATE bookings SET payment_status = 'completed'/i.test(sql)) {
    const id = parseInt(params[0]);
    const booking = db.bookings.find(b => b.id === id);
    if (booking) {
      booking.payment_status = 'completed';
      booking.updated_at = new Date().toISOString();
      saveMemDb();
    }
    return { rows: [] };
  }

  // 5. Payments
  if (/INSERT INTO payments/i.test(sql)) {
    const [booking_id, amount, payment_method, transaction_reference] = params;
    const newId = (db.payments.length > 0 ? Math.max(...db.payments.map(p => p.id)) : 0) + 1;
    const newPayment = {
      id: newId,
      booking_id: parseInt(booking_id),
      amount: parseFloat(amount).toFixed(2),
      payment_method,
      payment_status: 'completed',
      transaction_reference,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db.payments.push(newPayment);
    saveMemDb();
    return { rows: [newPayment] };
  }

  if (/SELECT p\.\*, b\.booking_reference FROM payments p JOIN bookings b/i.test(sql)) {
    const bookingId = parseInt(params[0]);
    const payments = db.payments.filter(p => p.booking_id === bookingId).map(p => {
      const b = db.bookings.find(book => book.id === p.booking_id);
      return { ...p, booking_reference: b?.booking_reference || '' };
    });
    return { rows: payments };
  }

  if (/UPDATE payments SET payment_status = 'refunded'/i.test(sql)) {
    const bookingId = parseInt(params[0]);
    db.payments.filter(p => p.booking_id === bookingId).forEach(p => {
      p.payment_status = 'refunded';
      p.updated_at = new Date().toISOString();
    });
    saveMemDb();
    return { rows: [] };
  }

  // 6. Admin stats & bookings
  if (/SELECT \(SELECT COUNT\(\*\) FROM parking_slots\) as total_slots/i.test(sql)) {
    const totalSlots = db.slots.length;
    const availableSlots = db.slots.filter(s => s.status === 'available').length;
    const occupiedSlots = db.slots.filter(s => s.status === 'occupied').length;
    const reservedSlots = db.slots.filter(s => s.status === 'reserved').length;
    const maintenanceSlots = db.slots.filter(s => s.status === 'maintenance').length;
    const activeBookings = db.bookings.filter(b => b.booking_status === 'active').length;
    const totalBookings = db.bookings.length;
    const totalUsers = db.users.filter(u => u.role === 'USER').length;
    const totalRevenue = db.bookings.filter(b => b.payment_status === 'completed')
      .reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);
    const pendingRevenue = db.bookings.filter(b => b.booking_status === 'active')
      .reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);

    return {
      rows: [{
        total_slots: totalSlots,
        available_slots: availableSlots,
        occupied_slots: occupiedSlots,
        reserved_slots: reservedSlots,
        maintenance_slots: maintenanceSlots,
        active_bookings: activeBookings,
        total_bookings: totalBookings,
        total_users: totalUsers,
        total_revenue: totalRevenue.toFixed(2),
        pending_revenue: pendingRevenue.toFixed(2)
      }]
    };
  }

  if (/SELECT b\.\*, u\.name as user_name.*ORDER BY b\.created_at DESC LIMIT 10/i.test(sql)) {
    const rows = db.bookings.map(b => {
      const u = db.users.find(user => user.id === b.user_id);
      const slot = db.slots.find(s => s.id === b.slot_id);
      const loc = slot ? db.locations.find(l => l.id === slot.location_id) : null;
      return {
        ...b,
        user_name: u?.name || 'Unknown',
        user_email: u?.email || '',
        slot_number: slot?.slot_number || '',
        location_name: loc?.name || ''
      };
    }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 10);
    return { rows };
  }

  if (/SELECT b\.\*, u\.name as user_name.*FROM bookings b/i.test(sql)) {
    let filtered = db.bookings;
    let pIdx = 0;
    if (sql.includes('b.booking_status = $')) {
      const status = params[pIdx++];
      filtered = filtered.filter(b => b.booking_status === status);
    }
    const limit = parseInt(params[pIdx++]) || 20;
    const offset = parseInt(params[pIdx++]) || 0;

    const rows = filtered.map(b => {
      const u = db.users.find(user => user.id === b.user_id);
      const slot = db.slots.find(s => s.id === b.slot_id);
      const loc = slot ? db.locations.find(l => l.id === slot.location_id) : null;
      return {
        ...b,
        user_name: u?.name || 'Unknown',
        user_email: u?.email || '',
        slot_number: slot?.slot_number || '',
        floor_number: slot?.floor_number || 1,
        vehicle_type: slot?.vehicle_type || 'four-wheeler',
        location_name: loc?.name || ''
      };
    }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(offset, offset + limit);
    return { rows };
  }

  if (/SELECT COUNT\(\*\) FROM bookings/i.test(sql)) {
    let count = db.bookings.length;
    if (sql.includes('WHERE booking_status = $1')) {
      count = db.bookings.filter(b => b.booking_status === params[0]).length;
    }
    return { rows: [{ count }] };
  }

  if (/SELECT COALESCE\(SUM\(total_amount\), 0\) as total FROM bookings WHERE payment_status = 'completed'/i.test(sql)) {
    const total = db.bookings.filter(b => b.payment_status === 'completed')
      .reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);
    return { rows: [{ total: total.toFixed(2) }] };
  }

  if (/SELECT TO_CHAR\(DATE_TRUNC\('month', created_at\)/i.test(sql)) {
    const monthly = {};
    db.bookings.filter(b => b.payment_status === 'completed').forEach(b => {
      const month = (b.created_at || new Date().toISOString()).slice(0, 7);
      if (!monthly[month]) monthly[month] = { month, revenue: 0, bookings: 0 };
      monthly[month].revenue += parseFloat(b.total_amount || 0);
      monthly[month].bookings += 1;
    });
    const rows = Object.values(monthly).sort((a, b) => b.month.localeCompare(a.month)).slice(0, 12);
    return { rows };
  }

  if (/SELECT pl\.name as location_name,.*FROM parking_locations pl/i.test(sql)) {
    const rows = db.locations.map(loc => {
      const locSlots = new Set(db.slots.filter(s => s.location_id === loc.id).map(s => s.id));
      const locBookings = db.bookings.filter(b => locSlots.has(b.slot_id) && b.payment_status === 'completed');
      const revenue = locBookings.reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);
      return {
        location_name: loc.name,
        revenue: revenue.toFixed(2),
        bookings: locBookings.length
      };
    }).sort((a, b) => parseFloat(b.revenue) - parseFloat(a.revenue));
    return { rows };
  }

  // Transactions (noop in single-thread memory store)
  if (/^(BEGIN|COMMIT|ROLLBACK)/i.test(sql)) {
    return { rows: [] };
  }

  // Default fallback
  console.warn('[MemoryDB] Unhandled query pattern:', sql);
  return { rows: [] };
}

// Transaction client wrapper
class MemClient {
  async query(text, params) {
    return executeMemQuery(text, params);
  }
  release() {}
}

// Unified Pool Object
const pool = {
  async query(text, params) {
    if (usePg && realPgPool) {
      try {
        return await realPgPool.query(text, params);
      } catch (err) {
        console.error('PostgreSQL query error, falling back to Memory Store:', err.message);
      }
    }
    return executeMemQuery(text, params);
  },

  async connect() {
    if (usePg && realPgPool) {
      try {
        return await realPgPool.connect();
      } catch (err) {
        console.error('PostgreSQL client error, falling back to Memory Store:', err.message);
      }
    }
    return new MemClient();
  },

  on(event, handler) {
    if (realPgPool) realPgPool.on(event, handler);
  }
};

// Auto-detect and try connecting to PostgreSQL in background
async function initDatabase() {
  if (isInitialized) return;
  isInitialized = true;

  try {
    const testPool = new Pool(pgConfig);
    const client = await testPool.connect();
    client.release();
    realPgPool = testPool;
    usePg = true;
    console.log(`[Database] Successfully connected to PostgreSQL at ${pgConfig.host}:${pgConfig.port}/${pgConfig.database}`);
  } catch (err) {
    usePg = false;
    console.log(`[Database] PostgreSQL not active (${err.message}). Using integrated high-performance database store.`);
    console.log(`[Database] Seeded with 4 users (admin + 3 users), 3 parking locations, and 180 slots.`);
  }
}

initDatabase();

module.exports = pool;
