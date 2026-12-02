import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { parkingAPI } from '../services/api';
import { MapPin, Search } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const ParkingLocations = () => {
  const [locations, setLocations] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    parkingAPI.getLocations()
      .then((res) => setLocations(res.data?.locations || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = locations.filter(
    (l) => l.name.toLowerCase().includes(search.toLowerCase()) || l.address.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner size="lg" className="py-20" />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Parking Locations</h1>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          <input
            type="text" placeholder="Search locations..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-11 w-full sm:w-72"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((loc) => (
          <Link key={loc.id} to={`/locations/${loc.id}/slots`} className="card hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-navy-100 rounded-xl"><MapPin className="h-6 w-6 text-navy-700" /></div>
              <span className="text-lg font-bold text-green-600">₹{parseFloat(loc.hourly_rate).toFixed(0)}/hr</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 group-hover:text-navy-700">{loc.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{loc.address}</p>
            <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-100">
              <div className="text-center p-2 bg-green-50 rounded-lg">
                <p className="text-lg font-bold text-green-600">{loc.available_slots}</p>
                <p className="text-xs text-gray-500">Available</p>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded-lg">
                <p className="text-lg font-bold text-gray-700">{loc.total_slots}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <MapPin className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">No locations found</p>
        </div>
      )}
    </div>
  );
};

export default ParkingLocations;
