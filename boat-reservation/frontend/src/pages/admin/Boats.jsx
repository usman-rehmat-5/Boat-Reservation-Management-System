import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';

export default function AdminBoats() {
  const [boats, setBoats] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBoats = () => {
    api.get('/boats').then(res => setBoats(res.data.boats)).finally(() => setLoading(false));
  };
  useEffect(() => { fetchBoats(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Remove this boat?')) return;
    try {
      await api.delete(`/boats/${id}`);
      toast.success('Boat removed');
      fetchBoats();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Manage Boats</h1>
          <Link to="/admin/boats/add" className="btn-primary flex items-center gap-2"><FiPlus /> Add Boat</Link>
        </div>

        {loading ? <div className="text-gray-500">Loading...</div> : boats.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <div className="text-6xl mb-4">🚢</div>
            <p className="text-xl font-medium">No boats yet</p>
            <Link to="/admin/boats/add" className="btn-primary inline-block mt-4">Add Your First Boat</Link>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Name', 'Type', 'Capacity', 'Price/hr', 'Location', 'Status', 'Rating', ''].map(h => (
                      <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {boats.map(b => (
                    <tr key={b.BOAT_ID} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium">{b.NAME}</td>
                      <td className="px-5 py-3 text-gray-500">{b.BOAT_TYPE}</td>
                      <td className="px-5 py-3">{b.CAPACITY}</td>
                      <td className="px-5 py-3 text-primary font-semibold">PKR {Number(b.PRICE_PER_HOUR).toLocaleString()}</td>
                      <td className="px-5 py-3 text-gray-500">{b.LOCATION}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${b.STATUS === 'active' ? 'bg-green-100 text-green-700' : b.STATUS === 'maintenance' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                          {b.STATUS}
                        </span>
                      </td>
                      <td className="px-5 py-3">⭐ {Number(b.AVG_RATING || 0).toFixed(1)}</td>
                      <td className="px-5 py-3">
                        <div className="flex gap-2">
                          <Link to={`/admin/boats/edit/${b.BOAT_ID}`} className="text-primary hover:text-sky-700"><FiEdit2 /></Link>
                          <button onClick={() => handleDelete(b.BOAT_ID)} className="text-red-400 hover:text-red-600"><FiTrash2 /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="sm:hidden space-y-3 p-3">
              {boats.map(b => (
                <div key={b.BOAT_ID} className="border border-gray-100 rounded-xl p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold text-gray-900">{b.NAME}</div>
                      <div className="text-xs text-gray-400">{b.BOAT_TYPE} · {b.LOCATION}</div>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${b.STATUS === 'active' ? 'bg-green-100 text-green-700' : b.STATUS === 'maintenance' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                      {b.STATUS}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Capacity: <strong>{b.CAPACITY}</strong></span>
                    <span className="text-primary font-bold">PKR {Number(b.PRICE_PER_HOUR).toLocaleString()}/hr</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">⭐ {Number(b.AVG_RATING || 0).toFixed(1)}</span>
                    <div className="flex gap-2">
                      <Link to={`/admin/boats/edit/${b.BOAT_ID}`} className="text-primary hover:text-sky-700 text-xs font-medium">Edit</Link>
                      <button onClick={() => handleDelete(b.BOAT_ID)} className="text-red-400 hover:text-red-600 text-xs font-medium">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
