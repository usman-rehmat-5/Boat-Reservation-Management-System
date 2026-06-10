import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
};

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchBookings = () => {
    const params = filter ? { status: filter } : {};
    api.get('/reservations/all', { params }).then(res => setBookings(res.data.reservations)).finally(() => setLoading(false));
  };
  useEffect(() => { fetchBookings(); }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/reservations/${id}/status`, { status });
      toast.success('Status updated');
      fetchBookings();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <h1 className="text-2xl font-bold">All Bookings</h1>
          <select className="input-field w-40" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {loading ? <div className="text-gray-500">Loading...</div> : (
          <div className="card overflow-hidden">
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['#', 'Customer', 'Boat', 'Date', 'Passengers', 'Amount', 'Status', 'Payment', 'Action', ''].map(h => (
                      <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.RESERVATION_ID} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">#{b.RESERVATION_ID}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{b.CUSTOMER_NAME}</div>
                        <div className="text-xs text-gray-400">{b.CUSTOMER_EMAIL}</div>
                      </td>
                      <td className="px-4 py-3">{b.BOAT_NAME}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{new Date(b.START_DATETIME).toLocaleDateString()}</td>
                      <td className="px-4 py-3">{b.PASSENGERS}</td>
                      <td className="px-4 py-3 text-primary font-semibold whitespace-nowrap">PKR {Number(b.TOTAL_AMOUNT).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColors[b.RESERVATION_STATUS?.toLowerCase()]}`}>
                          {b.RESERVATION_STATUS}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full ${b.PAYMENT_STATUS === 'paid' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                          {b.PAYMENT_STATUS || 'unpaid'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary"
                          value={b.RESERVATION_STATUS?.toLowerCase()}
                          onChange={e => updateStatus(b.RESERVATION_ID, e.target.value)}>
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <div className="sm:hidden space-y-3 p-3">
              {bookings.map(b => (
                <div key={b.RESERVATION_ID} className="border border-gray-100 rounded-xl p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold text-gray-900">#{b.RESERVATION_ID} · {b.BOAT_NAME}</div>
                      <div className="text-xs text-gray-400">{b.CUSTOMER_NAME}</div>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColors[b.RESERVATION_STATUS?.toLowerCase()]}`}>
                      {b.RESERVATION_STATUS}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">{b.CUSTOMER_EMAIL}</div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-gray-500">Date: <strong>{new Date(b.START_DATETIME).toLocaleDateString()}</strong></span>
                    <span className="text-gray-500">Pax: <strong>{b.PASSENGERS}</strong></span>
                    <div className="text-primary font-bold">PKR {Number(b.TOTAL_AMOUNT).toLocaleString()}</div>
                    <span className={`text-xs px-2 py-1 rounded-full text-center self-center ${b.PAYMENT_STATUS === 'paid' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                      {b.PAYMENT_STATUS || 'unpaid'}
                    </span>
                  </div>
                    <select className="text-xs border border-gray-200 rounded-lg px-2 py-1 w-full focus:outline-none focus:ring-1 focus:ring-primary"
                    value={b.RESERVATION_STATUS?.toLowerCase()}
                    onChange={e => updateStatus(b.RESERVATION_ID, e.target.value)}>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <Link to={`/admin/bookings/${b.RESERVATION_ID}`}
                    className="text-xs text-primary hover:underline font-medium block text-center">
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
