const app = require('./server/app');
const http = require('http');

async function runTests() {
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(5001, resolve));
  console.log('Test server started on port 5001');

  const BASE = 'http://127.0.0.1:5001/api';

  async function request(endpoint, options = {}) {
    const res = await fetch(`${BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { 'Authorization': `Bearer ${options.token}` } : {})
      },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  }

  try {
    // 1. Health check
    const health = await request('/health');
    console.log('✓ Health check:', health.status, health.data);
    if (health.status !== 200) throw new Error('Health check failed');

    // 2. Login as Admin
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@smartparking.com', password: 'admin123' })
    });
    console.log('✓ Admin login:', adminLogin.status, adminLogin.data.user?.name, 'Role:', adminLogin.data.user?.role);
    if (adminLogin.status !== 200 || adminLogin.data.user?.role !== 'ADMIN') throw new Error('Admin login failed');
    const adminToken = adminLogin.data.token;

    // 3. Login as User
    const userLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'john@example.com', password: 'user123' })
    });
    console.log('✓ User login:', userLogin.status, userLogin.data.user?.name, 'Role:', userLogin.data.user?.role);
    if (userLogin.status !== 200 || userLogin.data.user?.role !== 'USER') throw new Error('User login failed');
    const userToken = userLogin.data.token;

    // 4. Get locations
    const locations = await request('/parking/locations', { token: userToken });
    console.log('✓ Locations count:', locations.data.locations?.length);
    if (locations.data.locations?.length === 0) throw new Error('No locations returned');

    // 5. Get available slots
    const now = new Date();
    const startTime = new Date(now.getTime() + 3600000).toISOString();
    const endTime = new Date(now.getTime() + 7200000).toISOString();
    const available = await request(`/parking/available-slots?location_id=1&vehicle_type=four-wheeler&start_time=${startTime}&end_time=${endTime}`, { token: userToken });
    console.log('✓ Available 4-wheeler slots:', available.data.slots?.length);
    if (available.data.slots?.length === 0) throw new Error('No available slots');
    const targetSlot = available.data.slots[0];

    // 6. Book slot
    const bookRes = await request('/bookings', {
      method: 'POST',
      token: userToken,
      body: JSON.stringify({
        slot_id: targetSlot.id,
        vehicle_number: 'DL01XY9999',
        start_time: startTime,
        end_time: endTime
      })
    });
    console.log('✓ Booking created:', bookRes.status, 'Ref:', bookRes.data.booking?.booking_reference, 'Amount:', bookRes.data.booking?.total_amount);
    if (bookRes.status !== 201) throw new Error('Booking creation failed');
    const bookingId = bookRes.data.booking.id;

    // 7. Verify Double-booking prevention
    const doubleBook = await request('/bookings', {
      method: 'POST',
      token: userToken,
      body: JSON.stringify({
        slot_id: targetSlot.id,
        vehicle_number: 'DL01XY8888',
        start_time: startTime,
        end_time: endTime
      })
    });
    console.log('✓ Overlap prevention test (status 409 expected):', doubleBook.status, doubleBook.data.error);
    if (doubleBook.status !== 409) throw new Error('Double booking was not prevented!');

    // 8. Simulate payment
    const payRes = await request('/payments/simulate', {
      method: 'POST',
      token: userToken,
      body: JSON.stringify({ booking_id: bookingId, payment_method: 'credit_card' })
    });
    console.log('✓ Payment simulation:', payRes.status, 'Status:', payRes.data.payment?.payment_status);
    if (payRes.status !== 200) throw new Error('Payment simulation failed');

    // 9. Admin Dashboard stats
    const adminDash = await request('/admin/dashboard', { token: adminToken });
    console.log('✓ Admin dashboard stats:', adminDash.data.stats);
    if (adminDash.status !== 200) throw new Error('Admin dashboard failed');

    // 10. Cancel booking
    const cancelRes = await request(`/bookings/${bookingId}/cancel`, {
      method: 'PUT',
      token: userToken
    });
    console.log('✓ Cancel booking:', cancelRes.status, cancelRes.data.message);
    if (cancelRes.status !== 200) throw new Error('Cancel booking failed');

    console.log('\n========================================');
    console.log(' ALL END-TO-END TESTS PASSED SUCCESSFULLY! ');
    console.log('========================================\n');

  } catch (err) {
    console.error('Test failed:', err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runTests();
