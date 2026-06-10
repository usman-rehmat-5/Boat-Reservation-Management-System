import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import Spinner from '../../components/Spinner';
import { FiArrowLeft, FiSave } from 'react-icons/fi';

const emptyForm = { name: '', boat_type: '', capacity: '', price_per_hour: '', location: '', description: '', status: 'active' };

export default function AdminBoatForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      api.get(`/boats/${id}`).then(res => {
        const b = res.data.boat;
        setForm({
          name: b.NAME, boat_type: b.BOAT_TYPE, capacity: b.CAPACITY,
          price_per_hour: b.PRICE_PER_HOUR, location: b.LOCATION,
          description: b.DESCRIPTION || '', status: b.STATUS,
        });
      }).catch(() => {
        toast.error('Boat not found');
        navigate('/admin/boats');
      }).finally(() => setLoading(false));
    }
  }, [id, isEdit, navigate]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);
      if (isEdit) {
        await api.put(`/boats/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Boat updated');
      } else {
        await api.post('/boats', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Boat added');
      }
      navigate('/admin/boats');
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-8"><Spinner text="Loading boat..." /></main>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <Link to="/admin/boats" className="flex items-center gap-2 text-gray-500 hover:text-primary mb-6 font-medium text-sm">
          <FiArrowLeft /> Back to Boats
        </Link>

        <h1 className="text-2xl font-bold mb-8">{isEdit ? 'Edit Boat' : 'Add New Boat'}</h1>

        <div className="max-w-2xl">
          <form onSubmit={handleSave} className="card p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Boat Name</label>
                <input className="input-field" value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <input className="input-field" placeholder="e.g. Speedboat, Yacht"
                  value={form.boat_type} onChange={e => setForm(p => ({ ...p, boat_type: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
                <input type="number" className="input-field" value={form.capacity}
                  onChange={e => setForm(p => ({ ...p, capacity: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price per Hour (PKR)</label>
                <input type="number" className="input-field" value={form.price_per_hour}
                  onChange={e => setForm(p => ({ ...p, price_per_hour: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input className="input-field" value={form.location}
                  onChange={e => setForm(p => ({ ...p, location: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select className="input-field" value={form.status}
                  onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea className="input-field" rows={4} value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
              <input type="file" accept="image/*" className="input-field"
                onChange={e => setImageFile(e.target.files[0])} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving}
                className="btn-primary flex items-center gap-2">
                <FiSave /> {saving ? 'Saving...' : isEdit ? 'Update Boat' : 'Add Boat'}
              </button>
              <Link to="/admin/boats" className="btn-outline">Cancel</Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
