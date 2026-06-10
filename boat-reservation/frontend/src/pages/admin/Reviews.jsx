import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import { FiStar, FiTrash2 } from 'react-icons/fi';

const StarRating = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(s => (
      <FiStar key={s} size={14} className={s <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} />
    ))}
  </div>
);

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = () => {
    api.get('/reviews/all').then(res => setReviews(res.data.reviews)).finally(() => setLoading(false));
  };
  useEffect(() => { fetchReviews(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success('Review deleted');
      fetchReviews();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-2xl font-bold mb-8">Reviews Management</h1>

        {loading ? (
          <div className="text-gray-500">Loading...</div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <div className="text-6xl mb-4">⭐</div>
            <p className="text-xl font-medium">No reviews yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map(r => (
              <div key={r.REVIEW_ID} className="card p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-sky-400 text-white flex items-center justify-center font-bold shrink-0">
                  {r.FULL_NAME?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-gray-900">{r.FULL_NAME}</p>
                      <p className="text-xs text-gray-400">{r.EMAIL}</p>
                    </div>
                    <span className="text-xs text-gray-400 whitespace-nowrap">{new Date(r.CREATED_AT).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <StarRating rating={r.RATING} />
                    <span className="text-xs font-medium text-gray-500">on <strong>{r.BOAT_NAME}</strong></span>
                  </div>
                  {r.REVIEW_COMMENT && (
                    <p className="text-sm text-gray-600 mt-2">{r.REVIEW_COMMENT}</p>
                  )}
                </div>
                <button onClick={() => handleDelete(r.REVIEW_ID)}
                  className="text-red-400 hover:text-red-600 p-2 shrink-0">
                  <FiTrash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
