import { Car, Bike } from 'lucide-react';

const statusColors = {
  available: 'bg-green-100 border-green-400 text-green-800 hover:bg-green-200 cursor-pointer',
  occupied: 'bg-red-100 border-red-400 text-red-800',
  reserved: 'bg-yellow-100 border-yellow-400 text-yellow-800',
  maintenance: 'bg-gray-100 border-gray-400 text-gray-500',
};

const statusDots = {
  available: 'bg-green-500',
  occupied: 'bg-red-500',
  reserved: 'bg-yellow-500',
  maintenance: 'bg-gray-400',
};

const SlotGrid = ({ slots, onSlotSelect, selectedSlotId }) => {
  // Group slots by floor
  const floorGroups = (slots || []).reduce((acc, slot) => {
    const floor = slot.floor_number;
    if (!acc[floor]) acc[floor] = [];
    acc[floor].push(slot);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      {Object.entries(floorGroups).sort(([a], [b]) => a - b).map(([floor, floorSlots]) => (
        <div key={floor}>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="bg-navy-900 text-white text-xs px-2 py-1 rounded">Floor {floor}</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {floorSlots.map((slot) => (
              <div
                key={slot.id}
                onClick={() => slot.status === 'available' && onSlotSelect?.(slot)}
                className={`relative p-4 rounded-lg border-2 transition-all duration-200 ${
                  selectedSlotId === slot.id
                    ? 'ring-2 ring-navy-500 border-navy-500 bg-navy-50'
                    : statusColors[slot.status] || 'bg-gray-100 border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm">{slot.slot_number}</span>
                  <span className={`w-2.5 h-2.5 rounded-full ${statusDots[slot.status] || 'bg-gray-400'}`} />
                </div>
                <div className="flex items-center gap-1 text-xs opacity-75">
                  {slot.vehicle_type === 'two-wheeler'
                    ? <Bike className="h-3.5 w-3.5" />
                    : <Car className="h-3.5 w-3.5" />
                  }
                  <span>{slot.vehicle_type === 'two-wheeler' ? '2W' : '4W'}</span>
                </div>
                <div className="mt-1 text-xs capitalize opacity-60">{slot.status}</div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Legend */}
      <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-200">
        {[
          { status: 'available', label: 'Available' },
          { status: 'occupied', label: 'Occupied' },
          { status: 'reserved', label: 'Reserved' },
          { status: 'maintenance', label: 'Maintenance' },
        ].map((item) => (
          <div key={item.status} className="flex items-center gap-2 text-sm text-gray-600">
            <span className={`w-3 h-3 rounded-full ${statusDots[item.status]}`} />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SlotGrid;
