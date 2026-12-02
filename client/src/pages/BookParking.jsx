import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { parkingAPI, bookingAPI, paymentAPI } from '../services/api';
import { MapPin, Car, Clock, CreditCard, CheckCircle, Bike } from 'lucide-react';
import SlotGrid from '../components/SlotGrid';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const BookParking = () => {
  const locationState = useLocation().state;
  const navigate = useNavigate();

  const [step, setStep] = useState(locationState?.selectedSlot ? 3 : 1);
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(locationState?.location?.id || '');
  const [vehicleType, setVehicleType] = useState(locationState?.selectedSlot?.vehicle_type || 'four-wheeler');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(locationState?.selectedSlot || null);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);
  const [toast, setToast] = useState(null);
  const [locationDetails, setLocationDetails] = useState(locationState?.location || null);

  useEffect(() => {
    parkingAPI.getLocations().then((res) => setLocations(res.data?.locations || [])).catch(console.error);
  }, []);

  const fetchSlots = async () => {
    if (!selectedLocation || !vehicleType || !startTime || !endTime) return;
    setLoading(true);
    try {
      const res = await parkingAPI.getAvailableSlots({
        location_id: selectedLocation, vehicle_type: vehicleType, start_time: startTime, end_time: endTime,
      });
      setSlots(res.data?.slots || []);
      const loc = locations.find((l) => l.id === parseInt(selectedLocation));
      setLocationDetails(loc);
      setStep(3);
    } catch (err) {
      setToast({ message: 'Failed to fetch available slots', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const calculateCost = () => {
    if (!selectedSlot || !startTime || !endTime || !locationDetails) return 0;
    const hours = Math.max(1, Math.ceil((new Date(endTime) - new Date(startTime)) / (1000 * 60 * 60)));
    return (hours * parseFloat(locationDetails.hourly_rate)).toFixed(2);
  };

  const handleBooking = async () => {
    if (!selectedSlot || !vehicleNumber || !startTime || !endTime) {
      setToast({ message: 'Please fill in all fields', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const res = await bookingAPI.createBooking({
        slot_id: selectedSlot.id, vehicle_number: vehicleNumber,
        start_time: startTime, end_time: endTime,
      });
      setBooking(res.data.booking);
      setStep(5);
      setToast({ message: 'Booking created successfully!', type: 'success' });
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Booking failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!booking) return;
    setLoading(true);
    try {
      await paymentAPI.simulatePayment({ booking_id: booking.id, payment_method: 'credit_card' });
      setToast({ message: 'Payment processed successfully!', type: 'success' });
      setTimeout(() => navigate('/my-bookings'), 1500);
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Payment failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();
  const defaultStart = new Date(now.getTime() + 10 * 60000).toISOString().slice(0, 16);
  const defaultEnd = new Date(now.getTime() + 70 * 60000).toISOString().slice(0, 16);

  useEffect(() => {
    if (!startTime) setStartTime(defaultStart);
    if (!endTime) setEndTime(defaultEnd);
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <h1 className="text-2xl font-bold text-gray-800 mb-6">Book Parking</h1>

      {/* Steps indicator */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        {['Location & Time', 'Find Slots', 'Select Slot', 'Confirm', 'Payment'].map((s, i) => (
          <div key={i} className="flex items-center gap-2 shrink-0">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-navy-900 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              {step > i + 1 ? '✓' : i + 1}
            </div>
            <span className={`text-sm ${step === i + 1 ? 'font-medium text-gray-800' : 'text-gray-500'}`}>{s}</span>
            {i < 4 && <div className="w-8 h-px bg-gray-300" />}
          </div>
        ))}
      </div>

      {/* Step 1: Select location and time */}
      {step === 1 && (
        <div className="card space-y-5">
          <div>
            <label className="label">Parking Location</label>
            <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)} className="input-field">
              <option value="">Select a location</option>
              {locations.map((loc) => <option key={loc.id} value={loc.id}>{loc.name} — ₹{parseFloat(loc.hourly_rate).toFixed(0)}/hr</option>)}
            </select>
          </div>
          <div>
            <label className="label">Vehicle Type</label>
            <div className="flex gap-3">
              {['two-wheeler', 'four-wheeler'].map((type) => (
                <button key={type} onClick={() => setVehicleType(type)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${vehicleType === type ? 'border-navy-500 bg-navy-50 text-navy-800' : 'border-gray-200 hover:border-gray-300'}`}>
                  {type === 'two-wheeler' ? <Bike className="h-5 w-5" /> : <Car className="h-5 w-5" />}
                  <span className="text-sm font-medium capitalize">{type.replace('-', ' ')}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Start Time</label>
              <input type="datetime-local" value={startTime}
                onChange={(e) => setStartTime(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label">End Time</label>
              <input type="datetime-local" value={endTime}
                onChange={(e) => setEndTime(e.target.value)} className="input-field" />
            </div>
          </div>
          <button onClick={() => { fetchSlots(); setStep(2); }}
            disabled={!selectedLocation || !vehicleType || !startTime || !endTime || loading}
            className="btn-primary w-full">
            {loading ? 'Searching...' : 'Find Available Slots'}
          </button>
        </div>
      )}

      {/* Step 2: Loading */}
      {step === 2 && <LoadingSpinner size="lg" className="py-20" />}

      {/* Step 3: Select slot */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-1">Available Slots</h2>
            <p className="text-sm text-gray-500 mb-4">{locationDetails?.name} — Click an available slot to select it</p>
            {slots.length === 0 ? (
              <div className="text-center py-10 text-gray-500">
                <Car className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p className="font-medium">No slots available</p>
                <p className="text-sm mt-1">Try a different time or vehicle type</p>
                <button onClick={() => setStep(1)} className="btn-secondary mt-4">Change Search</button>
              </div>
            ) : (
              <SlotGrid slots={slots} onSlotSelect={(slot) => { setSelectedSlot(slot); setStep(4); }} selectedSlotId={selectedSlot?.id} />
            )}
          </div>
          <button onClick={() => setStep(1)} className="btn-secondary">← Back to Search</button>
        </div>
      )}

      {/* Step 4: Confirm booking */}
      {step === 4 && selectedSlot && (
        <div className="card space-y-6">
          <h2 className="text-lg font-semibold text-gray-800">Confirm Booking</h2>
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <div className="flex justify-between text-sm"><span className="text-gray-500">Location</span><span className="font-medium">{locationDetails?.name}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Slot</span><span className="font-medium">{selectedSlot.slot_number} (Floor {selectedSlot.floor_number})</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Vehicle Type</span><span className="font-medium capitalize">{selectedSlot.vehicle_type?.replace('-', ' ')}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Start Time</span><span className="font-medium">{new Date(startTime).toLocaleString()}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">End Time</span><span className="font-medium">{new Date(endTime).toLocaleString()}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Rate</span><span className="font-medium">₹{parseFloat(locationDetails?.hourly_rate || 0).toFixed(2)}/hr</span></div>
            <hr />
            <div className="flex justify-between text-lg font-bold"><span>Total</span><span className="text-green-600">₹{calculateCost()}</span></div>
          </div>
          <div>
            <label className="label">Vehicle Number</label>
            <input type="text" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
              className="input-field" placeholder="e.g., MH01AB1234" required />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(3)} className="btn-secondary flex-1">← Back</button>
            <button onClick={handleBooking} disabled={!vehicleNumber || loading} className="btn-primary flex-1">
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Payment */}
      {step === 5 && booking && (
        <div className="card text-center space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
            <CheckCircle className="h-9 w-9 text-green-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Booking Confirmed!</h2>
            <p className="text-gray-500 mt-1">Reference: <span className="font-mono font-medium">{booking.booking_reference}</span></p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 text-left space-y-2 max-w-sm mx-auto">
            <div className="flex justify-between text-sm"><span className="text-gray-500">Amount</span><span className="font-bold text-green-600">₹{parseFloat(booking.total_amount).toFixed(2)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Status</span><span className="capitalize font-medium">{booking.payment_status}</span></div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={handlePayment} disabled={loading} className="btn-primary flex items-center justify-center gap-2">
              <CreditCard className="h-4 w-4" /> {loading ? 'Processing...' : 'Pay Now (Simulated)'}
            </button>
            <button onClick={() => navigate('/my-bookings')} className="btn-secondary">View My Bookings</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookParking;
