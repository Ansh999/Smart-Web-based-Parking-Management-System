import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingAPI, parkingAPI } from '../services/api';
import { Car, MapPin, CalendarDays, Clock, ArrowRight, ParkingCircle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const UserDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingRes, locationRes] = await Promise.all([
          bookingAPI.getMyBookings(),
          parkingAPI.getLocations(),
        ]);
        setBookings(bookingRes.data?.bookings || []);
        setLocations(locationRes.data?.locations || []);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="py-20" />;

  const activeBookings = bookings.filter((b) => b.booking_status === 'active');
  const totalAvailable = locations.reduce((sum, l) => sum + parseInt(l.available_slots || 0), 0);

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-navy-900 to-blue-800 rounded-2xl p-8 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.name}! 👋</h1>
        <p className="text-blue-200">Find and book your perfect parking spot in seconds.</p>
        <Link to="/book" className="inline-flex items-center gap-2 mt-4 bg-white text-navy-900 px-5 py-2.5 rounded-lg font-medium hover:bg-blue-50 transition-colors">
          <Car className="h-5 w-5" /> Book Parking <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-xl"><ParkingCircle className="h-6 w-6 text-green-600" /></div>
          <div><p className="text-sm text-gray-500">Available Slots</p><p className="text-2xl font-bold text-gray-800">{totalAvailable}</p></div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-xl"><CalendarDays className="h-6 w-6 text-blue-600" /></div>
          <div><p className="text-sm text-gray-500">Active Bookings</p><p className="text-2xl font-bold text-gray-800">{activeBookings.length}</p></div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-purple-100 rounded-xl"><MapPin className="h-6 w-6 text-purple-600" /></div>
          <div><p className="text-sm text-gray-500">Locations</p><p className="text-2xl font-bold text-gray-800">{locations.length}</p></div>
        </div>
      </div>

      {/* Active Bookings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Active Bookings</h2>
          <Link to="/my-bookings" className="text-sm text-navy-700 font-medium hover:underline flex items-center gap-1">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {activeBookings.length === 0 ? (
          <div className="card text-center py-10 text-gray-500">
            <CalendarDays className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="font-medium">No active bookings</p>
            <p className="text-sm mt-1">Book a parking slot to get started</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {activeBookings.slice(0, 3).map((booking) => (
              <div key={booking.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-mono bg-navy-100 text-navy-800 px-2 py-0.5 rounded">{booking.booking_reference}</span>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Active</span>
                  </div>
                  <p className="font-medium text-gray-800">{booking.location_name} — Slot {booking.slot_number}</p>
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(booking.start_time).toLocaleString()} → {new Date(booking.end_time).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-800">₹{parseFloat(booking.total_amount).toFixed(2)}</p>
                  <p className="text-xs text-gray-500 capitalize">{booking.payment_status}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Locations */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Parking Locations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {locations.map((loc) => (
            <Link key={loc.id} to={`/locations/${loc.id}/slots`} className="card hover:shadow-md transition-shadow group">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 bg-navy-100 rounded-lg"><MapPin className="h-5 w-5 text-navy-700" /></div>
                <span className="text-sm font-bold text-green-600">₹{parseFloat(loc.hourly_rate).toFixed(0)}/hr</span>
              </div>
              <h3 className="font-semibold text-gray-800 group-hover:text-navy-700">{loc.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{loc.address}</p>
              <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100 text-sm">
                <span className="text-green-600 font-medium">{loc.available_slots} available</span>
                <span className="text-gray-400">{loc.total_slots} total</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
