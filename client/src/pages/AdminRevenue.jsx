import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { DollarSign, TrendingUp, Building2 } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminRevenue = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getRevenue()
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="py-20" />;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-800">Revenue Analytics</h1>

      {/* Total Revenue */}
      <div className="card bg-gradient-to-r from-emerald-500 to-green-600 text-white">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-white/20 rounded-xl"><DollarSign className="h-8 w-8" /></div>
          <div>
            <p className="text-green-100">Total Revenue</p>
            <p className="text-3xl font-bold">₹{parseFloat(data?.totalRevenue || 0).toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Revenue by Location */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2"><Building2 className="h-5 w-5 text-gray-400" /> Revenue by Location</h2>
        <div className="space-y-4">
          {data?.revenueByLocation?.map((loc, i) => {
            const maxRevenue = Math.max(...(data.revenueByLocation || []).map((l) => parseFloat(l.revenue) || 1));
            const pct = maxRevenue > 0 ? (parseFloat(loc.revenue) / maxRevenue) * 100 : 0;
            return (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-800">{loc.location_name}</span>
                  <span className="text-gray-600">₹{parseFloat(loc.revenue).toFixed(0)} ({loc.bookings} bookings)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-navy-700 h-3 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly Revenue */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2"><TrendingUp className="h-5 w-5 text-gray-400" /> Monthly Revenue</h2>
        {data?.monthlyRevenue?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left border-b bg-gray-50">
                <th className="p-3 font-medium text-gray-500">Month</th>
                <th className="p-3 font-medium text-gray-500">Revenue</th>
                <th className="p-3 font-medium text-gray-500">Bookings</th>
              </tr></thead>
              <tbody>
                {data.monthlyRevenue.map((m, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="p-3 font-medium">{m.month}</td>
                    <td className="p-3 text-green-600 font-medium">₹{parseFloat(m.revenue).toFixed(2)}</td>
                    <td className="p-3">{m.bookings}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center py-8 text-gray-500">No revenue data yet</p>
        )}
      </div>
    </div>
  );
};

export default AdminRevenue;
