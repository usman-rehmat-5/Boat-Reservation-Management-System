import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import ReviewModal from '../components/ReviewModal';
import { FiStar, FiChevronRight } from 'react-icons/fi';

const StarRating = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(s => (
      <FiStar key={s} size={14} className={s <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} />
    ))}
  </div>
);

export default function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);

  const fetchData = () => {
    api.get('/reservations/my').then(res => {
      const all = res.data.reservations || [];
      setCompleted(all.filter(r => r.STATUS === 'completed'));
      const reviewed = all.filter(r => r.REVIEW_ID).map(r => ({
        REVIEW_ID: r.REVIEW_ID,
        BOAT_NAME: r.BOAT_NAME,
        RATING: null,
        REVIEW_COMMENT: null,
        CREATED_AT: r.CREATED_AT,
        RESERVATION_ID: r.RESERVATION_ID,
      }));
      setReviews(reviewed);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openReview = (r) => {
    setSelectedReservation(r);
    setShowModal(true);
  };

  if (loading) return <Spinner text="Loading reviews..." />;

  const pendingReviews = completed.filter(r => !r.REVIEW_ID);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center">
          <FiStar size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Reviews</h1>
          <p className="text-sm text-gray-500">Rate your boat experiences</p>
        </div>
      </div>

      {/* Pending Reviews */}
      {pendingReviews.length > 0 && (
        <div className="mb-10">
          <h2 className="font-bold text-gray-900 mb-4">Pending Reviews</h2>
          <div className="space-y-3">
            {pendingReviews.map(r => (
              <div key={r.RESERVATION_ID} className="card p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">🚢</div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{r.BOAT_NAME}</p>
                    <p className="text-xs text-gray-400">{new Date(r.START_DATETIME).toLocaleDateString()}</p>
                  </div>
                </div>
                <button onClick={() => openReview(r)}
                  className="btn-primary text-sm py-2 px-4 shrink-0 flex items-center gap-1">
                  <FiStar size={14} /> Review
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past Reviews */}
      <h2 className="font-bold text-gray-900 mb-4">Past Reviews</h2>
      {reviews.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">⭐</div>
          <p className="text-lg font-medium text-gray-500">No reviews yet</p>
          <p className="text-sm mt-1">Your completed trips will appear here for review.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {reviews.map(r => (
            <Link key={r.REVIEW_ID} to={`/my-reservations/${r.RESERVATION_ID}`}
              className="card p-4 flex items-center gap-4 hover:shadow-md transition-all group">
              <span className="text-2xl">🚢</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 font-medium">{r.BOAT_NAME}</p>
                <p className="text-xs text-gray-400">{new Date(r.CREATED_AT).toLocaleDateString()}</p>
              </div>
              <FiChevronRight className="text-gray-300 group-hover:text-primary transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      )}

      {showModal && selectedReservation && (
        <ReviewModal
          reservation={selectedReservation}
          onClose={() => { setShowModal(false); setSelectedReservation(null); }}
          onSubmitted={() => { setShowModal(false); setSelectedReservation(null); fetchData(); }}
        />
      )}
    </div>
  );
}
