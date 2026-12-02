import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { ParkingCircle, Car, CalendarDays, Users, DollarSign, TrendingUp, Clock } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await adminAPI.getDashboard();
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="py-20" />;

  const stats = data?.stats;
  const totalSlots = parseInt(stats?.total_slots || 0);
  const occupiedSlots = parseInt(stats?.occupied_slots || 0) + parseInt(stats?.reserved_slots || 0);
  const occupancyPct = totalSlots > 0 ? ((occupiedSlots / totalSlots) * 100).toFixed(1) : 0;

  const statCards = [
    { label: 'Total Slots', value: stats?.total_slots, icon: ParkingCircle, color: 'bg-blue-100 text-blue-600' },
    { label: 'Available', value: stats?.available_slots, icon: Car, color: 'bg-green-100 text-green-600' },
    { label: 'Occupied', value: stats?.occupied_slots, icon: Car, color: 'bg-red-100 text-red-600' },
    { label: 'Reserved', value: stats?.reserved_slots, icon: Clock, color: 'bg-yellow-100 text-yellow-600' },
    { label: 'Active Bookings', value: stats?.active_bookings, icon: CalendarDays, color: 'bg-purple-100 text-purple-600' },
    { label: 'Total Users', value: stats?.total_users, icon: Users, color: 'bg-indigo-100 text-indigo-600' },
    { label: 'Total Revenue', value: `₹${parseFloat(stats?.total_revenue || 0).toFixed(0)}`, icon: DollarSign, color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Occupancy', value: `${occupancyPct}%`, icon: TrendingUp, color: 'bg-orange-100 text-orange-600' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <button onClick={() => { setLoading(true); fetchData(); }} className="btn-secondary text-sm">↻ Refresh</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card flex items-center gap-4">
              <div className={`p-3 rounded-xl ${card.color}`}><Icon className="h-6 w-6" /></div>
              <div><p className="text-sm text-gray-500">{card.label}</p><p className="text-xl font-bold text-gray-800">{card.value}</p></div>
            </div>
          );
        })}
      </div>

      {/* Occupancy Bar */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Parking Occupancy</h2>
        <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-500 ${parseFloat(occupancyPct) > 80 ? 'bg-red-500' : parseFloat(occupancyPct) > 50 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${occupancyPct}%` }}>
            <span className="text-xs font-medium text-white pl-2 leading-6">{occupancyPct}%</span>
          </div>
        </div>
        <div className="flex justify-between text-sm text-gray-500 mt-2">
          <span>{occupiedSlots} occupied</span>
          <span>{totalSlots} total capacity</span>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Bookings</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left border-b border-gray-200">
              <th className="pb-3 font-medium text-gray-500">Reference</th>
              <th className="pb-3 font-medium text-gray-500">User</th>
              <th className="pb-3 font-medium text-gray-500">Location</th>
              <th className="pb-3 font-medium text-gray-500">Slot</th>
              <th className="pb-3 font-medium text-gray-500">Amount</th>
              <th className="pb-3 font-medium text-gray-500">Status</th>
            </tr></thead>
            <tbody>
              {data?.recentBookings?.map((b) => (
                <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 font-mono text-xs">{b.booking_reference}</td>
                  <td className="py-3">{b.user_name}</td>
                  <td className="py-3">{b.location_name}</td>
                  <td className="py-3">{b.slot_number}</td>
                  <td className="py-3 font-medium">₹{parseFloat(b.total_amount).toFixed(0)}</td>
                  <td className="py-3"><span className={`text-xs px-2 py-1 rounded-full ${
                    b.booking_status === 'active' ? 'bg-green-100 text-green-700' :
                    b.booking_status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                  }`}>{b.booking_status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!data?.recentBookings || data.recentBookings.length === 0) && (
            <p className="text-center py-8 text-gray-500">No recent bookings</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
