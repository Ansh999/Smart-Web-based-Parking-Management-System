import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { parkingAPI } from '../services/api';
import { MapPin, Filter } from 'lucide-react';
import SlotGrid from '../components/SlotGrid';
import LoadingSpinner from '../components/LoadingSpinner';

const ParkingSlots = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [location, setLocation] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [floorFilter, setFloorFilter] = useState('');

  useEffect(() => {
    const fetchSlots = async () => {
      try {
        const params = {};
        if (vehicleFilter) params.vehicle_type = vehicleFilter;
        if (floorFilter) params.floor_number = floorFilter;
        const res = await parkingAPI.getLocationSlots(id, params);
        setLocation(res.data.location);
        setSlots(res.data.slots);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSlots();
  }, [id, vehicleFilter, floorFilter]);

  const handleSlotSelect = (slot) => {
    navigate('/book', { state: { selectedSlot: slot, location } });
  };

  if (loading) return <LoadingSpinner size="lg" className="py-20" />;

  const floors = [...new Set(slots.map((s) => s.floor_number))].sort();

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
          <MapPin className="h-4 w-4" /> {location?.address}
        </div>
        <h1 className="text-2xl font-bold text-gray-800">{location?.name}</h1>
        <p className="text-sm text-gray-500 mt-1">Hourly rate: ₹{parseFloat(location?.hourly_rate || 0).toFixed(2)}</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <select value={vehicleFilter} onChange={(e) => setVehicleFilter(e.target.value)} className="input-field py-2 px-3 text-sm w-auto">
            <option value="">All Vehicles</option>
            <option value="two-wheeler">Two Wheeler</option>
            <option value="four-wheeler">Four Wheeler</option>
          </select>
        </div>
        <select value={floorFilter} onChange={(e) => setFloorFilter(e.target.value)} className="input-field py-2 px-3 text-sm w-auto">
          <option value="">All Floors</option>
          {floors.map((f) => <option key={f} value={f}>Floor {f}</option>)}
        </select>
      </div>

      <div className="card">
        <SlotGrid slots={slots} onSlotSelect={handleSlotSelect} />
      </div>
    </div>
  );
};

export default ParkingSlots;
