import { useState, useEffect } from 'react';
import { adminAPI, bookingAPI } from '../services/api';
import { CalendarDays, XCircle } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      const res = await adminAPI.getAllBookings(params);
      setBookings(res.data?.bookings || []);
      setTotal(res.data?.total || 0);
      setTotalPages(res.data?.totalPages || 1);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchBookings(); }, [page, statusFilter]);

  const handleCancel = async () => {
    try {
      await bookingAPI.cancelBooking(cancelId);
      setToast({ message: 'Booking cancelled', type: 'success' });
      setCancelId(null);
      fetchBookings();
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Failed to cancel', type: 'error' });
    }
  };

  const statusColors = { active: 'bg-green-100 text-green-700', completed: 'bg-blue-100 text-blue-700', cancelled: 'bg-red-100 text-red-700' };
  const paymentColors = { pending: 'bg-yellow-100 text-yellow-700', completed: 'bg-green-100 text-green-700', refunded: 'bg-purple-100 text-purple-700' };

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">All Bookings <span className="text-sm font-normal text-gray-500">({total})</span></h1>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input-field py-2 w-auto">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? <LoadingSpinner size="lg" className="py-20" /> : (
        <>
          <div className="overflow-x-auto card p-0">
            <table className="w-full text-sm">
              <thead><tr className="text-left border-b bg-gray-50">
                <th className="p-4 font-medium text-gray-500">Reference</th>
                <th className="p-4 font-medium text-gray-500">User</th>
                <th className="p-4 font-medium text-gray-500">Location</th>
                <th className="p-4 font-medium text-gray-500">Slot</th>
                <th className="p-4 font-medium text-gray-500">Time</th>
                <th className="p-4 font-medium text-gray-500">Amount</th>
                <th className="p-4 font-medium text-gray-500">Status</th>
                <th className="p-4 font-medium text-gray-500">Payment</th>
                <th className="p-4 font-medium text-gray-500">Actions</th>
              </tr></thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="p-4 font-mono text-xs">{b.booking_reference}</td>
                    <td className="p-4">{b.user_name}</td>
                    <td className="p-4">{b.location_name}</td>
                    <td className="p-4">{b.slot_number}</td>
                    <td className="p-4 text-xs">{new Date(b.start_time).toLocaleDateString()}</td>
                    <td className="p-4 font-medium">₹{parseFloat(b.total_amount).toFixed(0)}</td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${statusColors[b.booking_status]}`}>{b.booking_status}</span></td>
                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${paymentColors[b.payment_status]}`}>{b.payment_status}</span></td>
                    <td className="p-4">
                      {b.booking_status === 'active' && (
                        <button onClick={() => setCancelId(b.id)} className="p-1.5 hover:bg-red-50 rounded" title="Cancel">
                          <XCircle className="h-4 w-4 text-red-500" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {bookings.length === 0 && <p className="text-center py-8 text-gray-500">No bookings found</p>}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm py-1.5 px-3">← Prev</button>
              <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary text-sm py-1.5 px-3">Next →</button>
            </div>
          )}
        </>
      )}

      <Modal isOpen={!!cancelId} onClose={() => setCancelId(null)} title="Cancel Booking">
        <p className="text-gray-600 mb-6">Are you sure you want to cancel this booking?</p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setCancelId(null)} className="btn-secondary">Keep</button>
          <button onClick={handleCancel} className="btn-danger">Cancel Booking</button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminBookings;
