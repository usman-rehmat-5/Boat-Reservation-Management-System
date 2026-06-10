import { useState } from 'react';
import { toast } from 'react-hot-toast';
import api from '../utils/api';
import { FiStar, FiX } from 'react-icons/fi';

export default function ReviewModal({ reservation, onClose, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { toast.error('Please select a rating'); return; }
    setSubmitting(true);
    try {
      await api.post('/reviews', {
        boat_id: reservation.BOAT_ID,
        reservation_id: reservation.RESERVATION_ID,
        rating,
        comment,
      });
      toast.success('Review submitted! Thank you 🌟');
      onSubmitted();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-lg">Rate Your Experience</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><FiX size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-1">Booking #{reservation.RESERVATION_ID}</p>
            <p className="font-semibold text-gray-900">{reservation.BOAT_NAME}</p>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-500 mb-3">Your Rating</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button key={star} type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(0)}
                  className="text-3xl transition-colors">
                  <FiStar
                    size={36}
                    className={star <= (hover || rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}
                  />
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2">
              {rating === 1 && 'Poor'}
              {rating === 2 && 'Fair'}
              {rating === 3 && 'Good'}
              {rating === 4 && 'Very Good'}
              {rating === 5 && 'Excellent'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your Review (optional)</label>
            <textarea className="input-field" rows={3} maxLength={500} placeholder="Share your experience..."
              value={comment} onChange={e => setComment(e.target.value)} />
            <p className="text-xs text-gray-400 text-right mt-1">{comment.length}/500</p>
          </div>

          <button type="submit" disabled={submitting || rating === 0}
            className="btn-primary w-full py-3 text-base">
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  );
}
