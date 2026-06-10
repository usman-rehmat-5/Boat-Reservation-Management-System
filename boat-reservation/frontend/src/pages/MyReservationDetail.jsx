import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import ReviewModal from '../components/ReviewModal';
import { FiMapPin, FiUsers, FiClock, FiDollarSign, FiCalendar, FiDownload, FiArrowLeft, FiStar, FiCheckCircle, FiXCircle, FiCreditCard } from 'react-icons/fi';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
};

export default function MyReservationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    api.get(`/reservations/${id}`).then(res => {
      setReservation(res.data.reservation);
    }).catch(() => {
      toast.error('Reservation not found');
      navigate('/my-reservations');
    }).finally(() => setLoading(false));
  }, [id, navigate]);

  const handleCancel = async () => {
    if (!confirm('Cancel this reservation?')) return;
    setCancelling(true);
    try {
      await api.put(`/reservations/${id}/cancel`, { reason: 'Cancelled by customer' });
      toast.success('Reservation cancelled');
      const res = await api.get(`/reservations/${id}`);
      setReservation(res.data.reservation);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel');
    } finally { setCancelling(false); }
  };

  const handlePay = () => {
    navigate(`/payment/${id}`);
  };

  const downloadInvoice = async () => {
    try {
      const res = await api.get(`/payments/invoice/${reservation.PAYMENT_ID}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `invoice-${reservation.PAYMENT_ID}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Invoice not available');
    }
  };

  if (loading) return <Spinner text="Loading reservation details..." />;
  if (!reservation) return null;

  const r = reservation;
  const canCancel = ['pending', 'confirmed'].includes(r.STATUS?.toLowerCase());
  const paid = r.PAYMENT_STATUS === 'paid';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/my-reservations" className="flex items-center gap-2 text-gray-500 hover:text-primary mb-6 font-medium text-sm">
        <FiArrowLeft /> Back to Reservations
      </Link>

      <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Booking #{r.RESERVATION_ID}</h1>
          <p className="text-gray-500 text-sm mt-1">Reserved on {new Date(r.CREATED_AT).toLocaleDateString()}</p>
        </div>
        <span className={`text-sm font-semibold px-3 py-1.5 rounded-full ${statusColors[r.STATUS?.toLowerCase()]}`}>
          {r.STATUS}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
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

          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-4">Trip Details</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <FiCalendar className="text-primary shrink-0" />
                <div>
                  <p className="text-gray-400 text-xs">Start</p>
                  <p className="font-medium text-gray-900">{new Date(r.START_DATETIME).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <FiCalendar className="text-red-400 shrink-0" />
                <div>
                  <p className="text-gray-400 text-xs">End</p>
                  <p className="font-medium text-gray-900">{new Date(r.END_DATETIME).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <FiClock className="text-primary shrink-0" />
                <div>
                  <p className="text-gray-400 text-xs">Duration</p>
                  <p className="font-medium text-gray-900">{r.DURATION_HOURS} hours</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-4">Payment Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Total Amount</span>
                <span className="font-bold text-primary text-lg">PKR {Number(r.TOTAL_AMOUNT).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Status</span>
                <span className={`font-semibold ${paid ? 'text-green-600' : 'text-yellow-600'}`}>
                  {paid ? 'Paid' : 'Unpaid'}
                </span>
              </div>
              {paid && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Payment Method</span>
                    <span className="font-medium capitalize text-gray-900">{r.PAYMENT_METHOD}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Paid At</span>
                    <span className="font-medium text-gray-900">{new Date(r.PAID_AT).toLocaleString()}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-6 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-4">Actions</h3>
            <div className="space-y-3">
              {!paid && r.STATUS !== 'cancelled' && r.STATUS !== 'completed' && (
                <button onClick={handlePay} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                  <FiCreditCard /> Pay Now
                </button>
              )}
              {paid && r.PAYMENT_ID && (
                <button onClick={downloadInvoice} className="btn-outline w-full py-3 flex items-center justify-center gap-2">
                  <FiDownload /> Download Invoice
                </button>
              )}
              {canCancel && (
                <button onClick={handleCancel} disabled={cancelling}
                  className="w-full py-3 flex items-center justify-center gap-2 border border-red-200 text-red-500 rounded-xl font-semibold hover:bg-red-50 transition-all disabled:opacity-50">
                  <FiXCircle /> {cancelling ? 'Cancelling...' : 'Cancel Booking'}
                </button>
              )}
              {r.STATUS === 'completed' && !r.REVIEW_ID && (
                <button onClick={() => setShowReview(true)}
                  className="btn-outline w-full py-3 flex items-center justify-center gap-2">
                  <FiStar /> Write Review
                </button>
              )}
              {r.REVIEW_ID && (
                <div className="w-full py-3 flex items-center justify-center gap-2 bg-amber-50 text-amber-600 rounded-xl font-semibold">
                  <FiStar /> Review Submitted
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {showReview && (
        <ReviewModal
          reservation={r}
          onClose={() => setShowReview(false)}
          onSubmitted={() => {
            setShowReview(false);
            api.get(`/reservations/${id}`).then(res => setReservation(res.data.reservation));
          }}
        />
      )}
    </div>
  );
}
