import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import Spinner from '../../components/Spinner';
import { FiArrowLeft, FiMapPin, FiClock, FiUsers, FiDollarSign, FiCalendar, FiMail, FiPhone } from 'react-icons/fi';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
};

export default function AdminBookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api.get(`/reservations/detail/${id}`).then(res => {
      setReservation(res.data.reservation);
    }).catch(() => {
      toast.error('Reservation not found');
      navigate('/admin/bookings');
    }).finally(() => setLoading(false));
  }, [id, navigate]);

  const updateStatus = async (status) => {
    setUpdating(true);
    try {
      await api.put(`/reservations/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      const res = await api.get(`/reservations/detail/${id}`);
      setReservation(res.data.reservation);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setUpdating(false); }
  };

  if (loading) return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-8"><Spinner text="Loading booking..." /></main>
    </div>
  );

  if (!reservation) return null;
  const r = reservation;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <Link to="/admin/bookings" className="flex items-center gap-2 text-gray-500 hover:text-primary mb-6 font-medium text-sm">
          <FiArrowLeft /> Back to Bookings
        </Link>

        <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Booking #{r.RESERVATION_ID}</h1>
            <p className="text-gray-500 text-sm mt-1">Created {new Date(r.CREATED_AT).toLocaleString()}</p>
          </div>
          <span className={`text-sm font-semibold px-3 py-1.5 rounded-full ${statusColors[r.STATUS?.toLowerCase()]}`}>
            {r.STATUS}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Boat Info */}
            <div className="card overflow-hidden">
              <div className="h-48 bg-gradient-to-br from-sky-100 to-blue-200 flex items-center justify-center">
                {r.IMAGE_URL
                  ? <img src={r.IMAGE_URL} alt={r.BOAT_NAME} className="w-full h-full object-cover" />
                  : <span className="text-6xl">🚢</span>}
              </div>
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-3">{r.BOAT_NAME}</h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-500"><FiMapPin className="text-primary shrink-0" /> {r.LOCATION}</div>
                  <div className="flex items-center gap-2 text-gray-500"><FiClock className="text-primary shrink-0" /> {r.BOAT_TYPE}</div>
                  <div className="flex items-center gap-2 text-gray-500"><FiUsers className="text-primary shrink-0" /> {r.PASSENGERS} passengers</div>
                  <div className="flex items-center gap-2 text-gray-500"><FiDollarSign className="text-primary shrink-0" /> PKR {Number(r.PRICE_PER_HOUR).toLocaleString()}/hr</div>
                </div>
                {r.DESCRIPTION && <p className="text-gray-500 text-sm mt-4">{r.DESCRIPTION}</p>}
              </div>
            </div>

            {/* Trip Details */}
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 mb-4">Trip Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400 text-xs">Start</p>
                  <p className="font-medium text-gray-900">{new Date(r.START_DATETIME).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">End</p>
                  <p className="font-medium text-gray-900">{new Date(r.END_DATETIME).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Duration</p>
                  <p className="font-medium text-gray-900">{r.DURATION_HOURS} hours</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Passengers</p>
                  <p className="font-medium text-gray-900">{r.PASSENGERS}</p>
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 mb-4">Payment Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Amount</span>
                  <span className="font-bold text-primary text-lg">PKR {Number(r.TOTAL_AMOUNT).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Payment Status</span>
                  <span className={`font-semibold ${r.PAYMENT_STATUS === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                    {r.PAYMENT_STATUS || 'unpaid'}
                  </span>
                </div>
                {r.PAYMENT_METHOD && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Method</span>
                    <span className="font-medium capitalize">{r.PAYMENT_METHOD}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {/* Customer Info */}
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 mb-4">Customer</h3>
              <div className="space-y-3 text-sm">
                <p className="font-semibold text-gray-900">{r.FULL_NAME}</p>
                <div className="flex items-center gap-2 text-gray-500"><FiMail size={14} /> {r.EMAIL}</div>
                {r.PHONE && <div className="flex items-center gap-2 text-gray-500"><FiPhone size={14} /> {r.PHONE}</div>}
              </div>
            </div>

            {/* Actions */}
            <div className="card p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">Change Status</h3>
              <div className="space-y-2">
                {['confirmed', 'completed', 'cancelled'].map(s => (
                  <button key={s} onClick={() => updateStatus(s)} disabled={r.STATUS === s || updating}
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 ${
                      s === 'confirmed' ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                      : s === 'completed' ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                      : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                    }`}>
                    {updating ? '...' : `Mark ${s}`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
