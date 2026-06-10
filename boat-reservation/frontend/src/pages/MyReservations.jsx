import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import ReviewModal from '../components/ReviewModal';
import { FiMapPin, FiCalendar, FiUsers, FiXCircle, FiCreditCard, FiEye, FiStar, FiChevronRight } from 'react-icons/fi';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
};

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);
  const [reviewing, setReviewing] = useState(null);

  const fetchReservations = async () => {
    try {
      const res = await api.get('/reservations/my');
      setReservations(res.data.reservations);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchReservations(); }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this reservation?')) return;
    setCancelling(id);
    try {
      await api.put(`/reservations/${id}/cancel`, { reason: 'Cancelled by customer' });
      toast.success('Reservation cancelled');
      fetchReservations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel');
    } finally { setCancelling(null); }
  };

  const canReview = (r) => r.STATUS === 'completed' && !r.REVIEW_ID;

  if (loading) return <Spinner text="Loading reservations..." />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold mb-8">My Reservations</h1>

      {reservations.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-6xl mb-4">📅</div>
          <p className="text-xl font-medium">No reservations yet</p>
          <Link to="/boats" className="btn-primary inline-block mt-4">Browse Boats</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map(r => (
            <div key={r.RESERVATION_ID} className="card p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex gap-4 items-start flex-1">
                  <div className="w-16 h-16 rounded-xl bg-sky-50 flex items-center justify-center text-3xl shrink-0 overflow-hidden">
                    {r.IMAGE_URL ? <img src={r.IMAGE_URL} className="w-full h-full object-cover" /> : '🚢'}
                  </div>
                  <div className="flex-1">
                    <Link to={`/my-reservations/${r.RESERVATION_ID}`} className="font-bold text-gray-900 hover:text-primary transition-colors">
                      {r.BOAT_NAME}
                    </Link>
                    <div className="text-sm text-gray-500 flex flex-wrap gap-3 mt-1">
                      <span className="flex items-center gap-1"><FiMapPin size={12}/> {r.LOCATION}</span>
                      <span className="flex items-center gap-1"><FiUsers size={12}/> {r.PASSENGERS} pax</span>
                    </div>
                    <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      <FiCalendar size={12}/>
                      {new Date(r.START_DATETIME).toLocaleString()} – {new Date(r.END_DATETIME).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColors[r.STATUS?.toLowerCase()]}`}>
                    {r.STATUS}
                  </span>
                  <div className="text-lg font-bold text-primary mt-2">PKR {Number(r.TOTAL_AMOUNT).toLocaleString()}</div>
                  <div className="text-xs text-gray-400">
                    Payment: {r.PAYMENT_STATUS || 'Pending'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100 flex-wrap">
                <Link to={`/my-reservations/${r.RESERVATION_ID}`}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary font-medium">
                  <FiEye size={13}/> View Details <FiChevronRight size={12}/>
                </Link>

                {r.STATUS === 'pending' && !r.PAYMENT_STATUS && (
                  <Link to={`/payment/${r.RESERVATION_ID}`}
                    className="flex items-center gap-1 text-xs text-primary hover:text-sky-700 font-medium">
                    <FiCreditCard size={13}/> Pay Now
                  </Link>
                )}

                {['pending', 'confirmed'].includes(r.STATUS?.toLowerCase()) && (
                  <button onClick={() => handleCancel(r.RESERVATION_ID)} disabled={cancelling === r.RESERVATION_ID}
                    className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium">
                    <FiXCircle size={13}/> {cancelling === r.RESERVATION_ID ? 'Cancelling...' : 'Cancel'}
                  </button>
                )}

                {canReview(r) && (
                  <button onClick={() => setReviewing(r)}
                    className="flex items-center gap-1 text-xs text-amber-500 hover:text-amber-600 font-medium">
                    <FiStar size={13}/> Write Review
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {reviewing && (
        <ReviewModal
          reservation={reviewing}
          onClose={() => setReviewing(null)}
          onSubmitted={fetchReservations}
        />
      )}
    </div>
  );
}
