import { useState, useEffect } from 'react';
import { bookingAPI, paymentAPI } from '../services/api';
import { CalendarDays, Clock, CreditCard, XCircle, MapPin } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchBookings = async () => {
    try {
      const res = await bookingAPI.getMyBookings();
      setBookings(res.data?.bookings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async () => {
    try {
      await bookingAPI.cancelBooking(cancelId);
      setToast({ message: 'Booking cancelled successfully', type: 'success' });
      setCancelId(null);
      fetchBookings();
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Failed to cancel booking', type: 'error' });
    }
  };

  const handlePay = async (bookingId) => {
    try {
      await paymentAPI.simulatePayment({ booking_id: bookingId, payment_method: 'credit_card' });
      setToast({ message: 'Payment processed successfully!', type: 'success' });
      fetchBookings();
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Payment failed', type: 'error' });
    }
  };

  const statusBadge = (status) => {
    const colors = { active: 'bg-green-100 text-green-700', completed: 'bg-blue-100 text-blue-700', cancelled: 'bg-red-100 text-red-700' };
    return <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${colors[status] || 'bg-gray-100 text-gray-700'}`}>{status}</span>;
  };

  const paymentBadge = (status) => {
    const colors = { pending: 'bg-yellow-100 text-yellow-700', completed: 'bg-green-100 text-green-700', refunded: 'bg-purple-100 text-purple-700', failed: 'bg-red-100 text-red-700' };
    return <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${colors[status] || 'bg-gray-100 text-gray-700'}`}>{status}</span>;
  };

  if (loading) return <LoadingSpinner size="lg" className="py-20" />;

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Bookings</h1>

      {bookings.length === 0 ? (
        <div className="card text-center py-16 text-gray-500">
          <CalendarDays className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">No bookings yet</p>
          <p className="text-sm mt-1">Book a parking slot to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="card">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="font-mono text-sm bg-navy-100 text-navy-800 px-2 py-0.5 rounded">{b.booking_reference}</span>
                    {statusBadge(b.booking_status)}
                    {paymentBadge(b.payment_status)}
                  </div>
                  <h3 className="font-semibold text-gray-800">{b.location_name} — Slot {b.slot_number}</h3>
                  <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Floor {b.floor_number}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {new Date(b.start_time).toLocaleString()} → {new Date(b.end_time).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Vehicle: {b.vehicle_number} | Type: {b.vehicle_type?.replace('-', ' ')}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right mr-4">
                    <p className="text-lg font-bold text-gray-800">₹{parseFloat(b.total_amount).toFixed(2)}</p>
                  </div>
                  {b.booking_status === 'active' && b.payment_status === 'pending' && (
                    <button onClick={() => handlePay(b.id)} className="btn-primary text-sm flex items-center gap-1 py-2 px-3">
                      <CreditCard className="h-4 w-4" /> Pay
                    </button>
                  )}
                  {b.booking_status === 'active' && (
                    <button onClick={() => setCancelId(b.id)} className="btn-danger text-sm flex items-center gap-1 py-2 px-3">
                      <XCircle className="h-4 w-4" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!cancelId} onClose={() => setCancelId(null)} title="Cancel Booking">
        <p className="text-gray-600 mb-6">Are you sure you want to cancel this booking? This action cannot be undone. If payment was made, it will be refunded.</p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setCancelId(null)} className="btn-secondary">Keep Booking</button>
          <button onClick={handleCancel} className="btn-danger">Cancel Booking</button>
        </div>
      </Modal>
    </div>
  );
};

export default MyBookings;
