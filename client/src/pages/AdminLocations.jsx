import { useState, useEffect } from 'react';
import { parkingAPI } from '../services/api';
import { MapPin, Plus, Edit, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminLocations = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLoc, setEditingLoc] = useState(null);
  const [form, setForm] = useState({ name: '', address: '', total_slots: 0, hourly_rate: '' });
  const [toast, setToast] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const fetchLocations = async () => {
    try {
      const res = await parkingAPI.getLocations();
      setLocations(res.data?.locations || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchLocations(); }, []);

  const openAdd = () => { setEditingLoc(null); setForm({ name: '', address: '', total_slots: 0, hourly_rate: '' }); setModalOpen(true); };
  const openEdit = (loc) => { setEditingLoc(loc); setForm({ name: loc.name, address: loc.address, total_slots: loc.total_slots, hourly_rate: loc.hourly_rate }); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingLoc) {
        await parkingAPI.updateLocation(editingLoc.id, form);
        setToast({ message: 'Location updated', type: 'success' });
      } else {
        await parkingAPI.createLocation(form);
        setToast({ message: 'Location created', type: 'success' });
      }
      setModalOpen(false);
      fetchLocations();
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Operation failed', type: 'error' });
    }
  };

  const handleDelete = async () => {
    try {
      await parkingAPI.deleteLocation(deleteId);
      setToast({ message: 'Location deleted', type: 'success' });
      setDeleteId(null);
      fetchLocations();
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Failed to delete', type: 'error' });
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="py-20" />;

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Locations</h1>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus className="h-4 w-4" /> Add Location</button>
      </div>

      <div className="grid gap-4">
        {locations.map((loc) => (
          <div key={loc.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-navy-100 rounded-xl shrink-0"><MapPin className="h-6 w-6 text-navy-700" /></div>
              <div>
                <h3 className="font-semibold text-gray-800">{loc.name}</h3>
                <p className="text-sm text-gray-500">{loc.address}</p>
                <div className="flex gap-4 mt-2 text-sm">
                  <span className="text-green-600 font-medium">{loc.available_slots} available</span>
                  <span className="text-gray-500">{loc.total_slots} total</span>
                  <span className="font-medium">₹{parseFloat(loc.hourly_rate).toFixed(0)}/hr</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => openEdit(loc)} className="p-2 hover:bg-gray-100 rounded-lg" title="Edit"><Edit className="h-4 w-4 text-gray-600" /></button>
              <button onClick={() => setDeleteId(loc.id)} className="p-2 hover:bg-red-50 rounded-lg" title="Delete"><Trash2 className="h-4 w-4 text-red-500" /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingLoc ? 'Edit Location' : 'Add Location'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Name</label><input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="input-field" required /></div>
          <div><label className="label">Address</label><textarea value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="input-field" rows="2" required /></div>
          <div><label className="label">Hourly Rate (₹)</label><input type="number" step="0.01" min="0" value={form.hourly_rate} onChange={(e) => setForm({...form, hourly_rate: e.target.value})} className="input-field" required /></div>
          <button type="submit" className="btn-primary w-full">{editingLoc ? 'Update' : 'Create'} Location</button>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Location">
        <p className="text-gray-600 mb-6">Are you sure? This will also delete all slots and bookings for this location.</p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminLocations;
