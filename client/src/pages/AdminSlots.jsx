import { useState, useEffect } from 'react';
import { parkingAPI } from '../services/api';
import { ParkingCircle, Plus, Edit, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminSlots = () => {
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);
  const [form, setForm] = useState({ location_id: '', slot_number: '', floor_number: 1, vehicle_type: 'four-wheeler' });
  const [toast, setToast] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    parkingAPI.getLocations().then((res) => {
      const locs = res.data?.locations || [];
      setLocations(locs);
      if (locs.length > 0) setSelectedLocation(locs[0].id.toString());
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedLocation) {
      setLoading(true);
      parkingAPI.getLocationSlots(selectedLocation).then((res) => setSlots(res.data?.slots || [])).catch(console.error).finally(() => setLoading(false));
    }
  }, [selectedLocation]);

  const openAdd = () => { setEditingSlot(null); setForm({ location_id: selectedLocation, slot_number: '', floor_number: 1, vehicle_type: 'four-wheeler' }); setModalOpen(true); };
  const openEdit = (slot) => { setEditingSlot(slot); setForm({ status: slot.status, vehicle_type: slot.vehicle_type }); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSlot) {
        await parkingAPI.updateSlot(editingSlot.id, form);
        setToast({ message: 'Slot updated', type: 'success' });
      } else {
        await parkingAPI.createSlot(form);
        setToast({ message: 'Slot created', type: 'success' });
      }
      setModalOpen(false);
      const res = await parkingAPI.getLocationSlots(selectedLocation);
      setSlots(res.data?.slots || []);
    } catch (err) {
      setToast({ message: err.response?.data?.error || err.response?.data?.errors?.[0]?.msg || 'Operation failed', type: 'error' });
    }
  };

  const handleDelete = async () => {
    try {
      await parkingAPI.deleteSlot(deleteId);
      setToast({ message: 'Slot deleted', type: 'success' });
      setDeleteId(null);
      const res = await parkingAPI.getLocationSlots(selectedLocation);
      setSlots(res.data?.slots || []);
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Failed to delete', type: 'error' });
    }
  };

  const statusColors = { available: 'bg-green-100 text-green-700', occupied: 'bg-red-100 text-red-700', reserved: 'bg-yellow-100 text-yellow-700', maintenance: 'bg-gray-100 text-gray-700' };

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Slots</h1>
        <div className="flex gap-3">
          <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)} className="input-field py-2 w-auto">
            {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <button onClick={openAdd} className="btn-primary flex items-center gap-2 shrink-0"><Plus className="h-4 w-4" /> Add Slot</button>
        </div>
      </div>

      {loading ? <LoadingSpinner size="lg" className="py-20" /> : (
        <div className="overflow-x-auto card p-0">
          <table className="w-full text-sm">
            <thead><tr className="text-left border-b border-gray-200 bg-gray-50">
              <th className="p-4 font-medium text-gray-500">Slot #</th>
              <th className="p-4 font-medium text-gray-500">Floor</th>
              <th className="p-4 font-medium text-gray-500">Vehicle Type</th>
              <th className="p-4 font-medium text-gray-500">Status</th>
              <th className="p-4 font-medium text-gray-500">Actions</th>
            </tr></thead>
            <tbody>
              {slots.map((slot) => (
                <tr key={slot.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="p-4 font-medium">{slot.slot_number}</td>
                  <td className="p-4">{slot.floor_number}</td>
                  <td className="p-4 capitalize">{slot.vehicle_type?.replace('-', ' ')}</td>
                  <td className="p-4"><span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[slot.status]}`}>{slot.status}</span></td>
                  <td className="p-4">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(slot)} className="p-1.5 hover:bg-gray-100 rounded" title="Edit"><Edit className="h-4 w-4 text-gray-600" /></button>
                      <button onClick={() => setDeleteId(slot.id)} className="p-1.5 hover:bg-red-50 rounded" title="Delete"><Trash2 className="h-4 w-4 text-red-500" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {slots.length === 0 && <p className="text-center py-8 text-gray-500">No slots for this location</p>}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingSlot ? 'Edit Slot' : 'Add Slot'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editingSlot && (
            <>
              <div><label className="label">Slot Number</label><input type="text" value={form.slot_number} onChange={(e) => setForm({...form, slot_number: e.target.value.toUpperCase()})} className="input-field" placeholder="e.g., A1" required /></div>
              <div><label className="label">Floor Number</label><input type="number" min="1" value={form.floor_number} onChange={(e) => setForm({...form, floor_number: parseInt(e.target.value)})} className="input-field" required /></div>
            </>
          )}
          <div>
            <label className="label">Vehicle Type</label>
            <select value={form.vehicle_type} onChange={(e) => setForm({...form, vehicle_type: e.target.value})} className="input-field">
              <option value="four-wheeler">Four Wheeler</option>
              <option value="two-wheeler">Two Wheeler</option>
            </select>
          </div>
          {editingSlot && (
            <div>
              <label className="label">Status</label>
              <select value={form.status} onChange={(e) => setForm({...form, status: e.target.value})} className="input-field">
                <option value="available">Available</option>
                <option value="occupied">Occupied</option>
                <option value="reserved">Reserved</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          )}
          <button type="submit" className="btn-primary w-full">{editingSlot ? 'Update' : 'Create'} Slot</button>
        </form>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Slot">
        <p className="text-gray-600 mb-6">Are you sure you want to delete this slot?</p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminSlots;
