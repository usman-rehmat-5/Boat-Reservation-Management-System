import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { FiUsers, FiMapPin, FiStar, FiClock, FiDollarSign, FiCheckCircle, FiXCircle, FiAlertCircle } from 'react-icons/fi';

export default function BoatDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [boat, setBoat] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState({ start: '', end: '', passengers: 1 });
  const [submitting, setSubmitting] = useState(false);
  const [total, setTotal] = useState(0);
  const [availability, setAvailability] = useState(null);
  const [checkingAvail, setCheckingAvail] = useState(false);

  useEffect(() => {
    api.get(`/boats/${id}`).then(res => {
      setBoat(res.data.boat);
      setReviews(res.data.reviews);
    }).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (boat && booking.start && booking.end) {
      const hrs = (new Date(booking.end) - new Date(booking.start)) / 3600000;
      setTotal(hrs > 0 ? hrs * boat.PRICE_PER_HOUR : 0);
    }
  }, [booking.start, booking.end, boat]);

  const checkAvailability = useCallback(async () => {
    if (!booking.start || !booking.end) return;
    if (new Date(booking.end) <= new Date(booking.start)) { setAvailability(false); return; }
    setCheckingAvail(true);
    try {
      const res = await api.get('/boats/availability', {
        params: { boat_id: id, start: booking.start, end: booking.end }
      });
      setAvailability(res.data.available);
    } catch {
      setAvailability(null);
    } finally { setCheckingAvail(false); }
  }, [booking.start, booking.end, id]);

  useEffect(() => {
    const timer = setTimeout(checkAvailability, 500);
    return () => clearTimeout(timer);
  }, [checkAvailability]);

  const handleBook = async () => {
    if (!user) { navigate('/login'); return; }
    if (!booking.start || !booking.end) { toast.error('Select date & time'); return; }
    if (new Date(booking.end) <= new Date(booking.start)) { toast.error('End time must be after start'); return; }
    if (availability === false) { toast.error('Boat is not available for this time slot'); return; }
    const p = Number(booking.passengers);
    if (p < 1 || p > boat.CAPACITY) { toast.error(`Passengers must be between 1 and ${boat.CAPACITY}`); return; }
    setSubmitting(true);
    try {
      await api.post('/reservations', {
        boat_id: id,
        start_datetime: booking.start.replace('T', ' ') + ':00',
        end_datetime: booking.end.replace('T', ' ') + ':00',
        passengers: booking.passengers,
      });
      toast.success('Booking confirmed! Check your email 🎉');
      navigate('/my-reservations');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setSubmitting(false); }
  };

  if (loading) return <Spinner text="Loading boat details..." />;
  if (!boat) return (
    <div className="max-w-5xl mx-auto px-6 py-20 text-center">
      <div className="text-6xl mb-4">🚢</div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Boat Not Found</h2>
      <p className="text-gray-500 mb-6">This boat may have been removed or is no longer available.</p>
      <button onClick={() => navigate('/boats')} className="btn-primary">Browse Boats</button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card overflow-hidden">
            <div className="h-56 sm:h-72 bg-gradient-to-br from-sky-100 to-blue-200 flex items-center justify-center">
              {boat.IMAGE_URL
                ? <img src={boat.IMAGE_URL} alt={boat.NAME} className="w-full h-full object-cover" />
                : <span className="text-6xl sm:text-8xl">🚢</span>}
            </div>
            <div className="p-4 sm:p-6">
              <div className="flex items-start justify-between mb-3">
                <h1 className="text-xl sm:text-2xl font-bold">{boat.NAME}</h1>
                <span className="bg-sky-50 text-primary text-sm font-semibold px-3 py-1 rounded-full">{boat.BOAT_TYPE}</span>
              </div>
              <div className="flex flex-wrap gap-3 sm:gap-4 text-sm text-gray-500 mb-4">
                <span className="flex items-center gap-1"><FiMapPin /> {boat.LOCATION}</span>
                <span className="flex items-center gap-1"><FiUsers /> {boat.CAPACITY} passengers</span>
                <span className="flex items-center gap-1"><FiDollarSign /> PKR {Number(boat.PRICE_PER_HOUR).toLocaleString()}/hr</span>
                {boat.AVG_RATING > 0 && (
                  <span className="flex items-center gap-1 text-amber-500"><FiStar fill="currentColor" /> {Number(boat.AVG_RATING).toFixed(1)} ({boat.TOTAL_REVIEWS})</span>
                )}
              </div>
              {boat.DESCRIPTION && <p className="text-gray-600 leading-relaxed">{boat.DESCRIPTION}</p>}
            </div>
          </div>

          {reviews.length > 0 && (
            <div className="card p-6">
              <h2 className="font-bold text-lg mb-4">Customer Reviews</h2>
              <div className="space-y-4">
                {reviews.map(r => (
                  <div key={r.REVIEW_ID} className="border-b border-gray-100 pb-4 last:border-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
                        {r.FULL_NAME?.[0]}
                      </div>
                      <span className="font-medium">{r.FULL_NAME}</span>
                      <div className="flex text-amber-400 text-xs ml-auto">
                        {'★'.repeat(r.RATING)}{'☆'.repeat(5 - r.RATING)}
                      </div>
                    </div>
                    {r.REVIEW_COMMENT && <p className="text-gray-600 text-sm ml-10">{r.REVIEW_COMMENT}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}


        </div>

        <div className="lg:col-span-1">
          <div className="card p-4 sm:p-6 sticky top-24">
            <h2 className="font-bold text-xl mb-5">Book This Boat</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date & Time</label>
                <input type="datetime-local" className="input-field"
                  value={booking.start} onChange={e => setBooking(p => ({ ...p, start: e.target.value }))}
                  min={new Date().toISOString().slice(0, 16)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date & Time</label>
                <input type="datetime-local" className="input-field"
                  value={booking.end} onChange={e => setBooking(p => ({ ...p, end: e.target.value }))}
                  min={booking.start || new Date().toISOString().slice(0, 16)} />
              </div>

              {availability !== null && booking.start && booking.end && (
                <div className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg ${availability ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                  {checkingAvail ? (
                    <><FiAlertCircle /> Checking availability...</>
                  ) : availability ? (
                    <><FiCheckCircle /> Available for this time</>
                  ) : (
                    <><FiXCircle /> Not available — try different time</>
                  )}
                </div>
              )}

              {checkingAvail && (
                <div className="flex items-center gap-2 text-sm text-gray-500 px-3 py-2">
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-primary rounded-full animate-spin" />
                  Checking availability...
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Passengers (max {boat.CAPACITY})</label>
                <input type="number" className="input-field" min="1" max={boat.CAPACITY}
                  value={booking.passengers} onChange={e => setBooking(p => ({ ...p, passengers: e.target.value }))} />
              </div>

              {total > 0 && (
                <div className="bg-sky-50 rounded-xl p-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Duration</span>
                    <span>{((new Date(booking.end) - new Date(booking.start)) / 3600000).toFixed(1)} hrs</span>
                  </div>
                  <div className="flex justify-between font-bold text-gray-900 text-lg border-t border-sky-100 pt-2 mt-2">
                    <span>Total</span>
                    <span className="text-primary">PKR {total.toLocaleString()}</span>
                  </div>
                </div>
              )}

              <button onClick={handleBook} disabled={submitting || boat.STATUS !== 'active' || availability === false}
                className="btn-primary w-full py-3 text-base">
                {submitting ? 'Booking...' : boat.STATUS !== 'active' ? 'Not Available' : 'Confirm Booking'}
              </button>

              {!user && <p className="text-center text-sm text-gray-500">You need to <Link to="/login" className="text-primary font-medium">login</Link> to book</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
