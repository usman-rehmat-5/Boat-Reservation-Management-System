import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { FiAnchor, FiShield, FiClock, FiStar, FiSearch, FiUsers, FiMapPin } from 'react-icons/fi';

export default function Home() {
  const [stats, setStats] = useState(null);
  const [featured, setFeatured] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/boats/stats/public').then(res => {
      setStats(res.data.stats);
    }).catch(() => {
      setStats({ TOTAL_BOOKINGS: 0, ACTIVE_BOATS: 0, AVG_RATING: 0 });
    });
  }, []);

  useEffect(() => {
    api.get('/boats', { params: { sort: 'rating' } }).then(res => {
      setFeatured(res.data.boats.slice(0, 6));
    }).catch(() => {});
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/search?q=${encodeURIComponent(search.trim())}`);
    }
  };

  const features = [
    { icon: <FiAnchor size={28} />, title: 'Wide Selection', desc: 'Speedboats, yachts, houseboats across Pakistan' },
    { icon: <FiShield size={28} />, title: 'Safe & Verified', desc: 'All boats are inspected and certified' },
    { icon: <FiClock size={28} />, title: 'Instant Booking', desc: 'Book in minutes, get confirmation via email' },
    { icon: <FiStar size={28} />, title: 'Top Rated', desc: 'Verified reviews from real customers' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative text-white py-28 px-6 overflow-hidden">
        <div className="absolute inset-0 z-10" style={{background: 'linear-gradient(135deg, rgba(15,23,42,0.6), rgba(8,47,73,0.4), rgba(15,23,42,0.5))'}} />
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{backgroundImage: 'url(/images/landing.jpg)'}} />
        <div className="max-w-4xl mx-auto text-center relative z-20">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-2 rounded-full text-sm font-medium mb-6">
            🚢 Pakistan's #1 Boat Booking Platform
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">
            Find Your Perfect <span className="text-primary">Boat</span>
          </h1>
          <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
            Search speedboats, yachts, and houseboats across Pakistan. Book instantly.
          </p>

          {/* Hero Search */}
          <form onSubmit={handleHeroSearch} className="max-w-xl mx-auto mb-8">
            <div className="relative">
              <FiSearch className="absolute left-4 top-4 text-gray-400" size={20} />
              <input
                className="w-full pl-12 pr-4 py-4 rounded-2xl text-gray-900 text-lg shadow-xl focus:ring-4 focus:ring-primary/30 focus:outline-none"
                placeholder='Search "speedboat Karachi" or "yacht"...'
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <button type="submit" className="absolute right-2 top-2 bg-primary text-white px-6 py-2 rounded-xl font-semibold hover:bg-sky-600 transition-all">
                Search
              </button>
            </div>
          </form>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/boats" className="bg-primary text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-sky-600 transition-all">
              Browse All Boats
            </Link>
            <Link to="/register" className="bg-white/10 backdrop-blur border border-white/20 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-white/20 transition-all">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary text-white py-10">
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          {stats ? (
            <>
              <div>
                <div className="text-3xl font-extrabold">{Number(stats.TOTAL_BOOKINGS).toLocaleString()}+</div>
                <div className="text-sky-100 text-sm mt-1">Bookings Made</div>
              </div>
              <div>
                <div className="text-3xl font-extrabold">{stats.ACTIVE_BOATS}+</div>
                <div className="text-sky-100 text-sm mt-1">Boats Available</div>
              </div>
              <div>
                <div className="text-3xl font-extrabold">{stats.AVG_RATING}★</div>
                <div className="text-sky-100 text-sm mt-1">Average Rating</div>
              </div>
            </>
          ) : (
            <div className="col-span-3 text-sky-100 text-sm">Loading stats...</div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Boat Reserve?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card p-6 text-center hover:shadow-md transition-shadow">
                <div className="text-primary flex justify-center mb-4">{f.icon}</div>
                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Boats */}
      {featured.length > 0 && (
        <section className="py-20 px-6 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Featured Boats</h2>
                <p className="text-gray-500 mt-2">Top-rated boats our customers love</p>
              </div>
              <Link to="/boats" className="text-primary font-semibold text-sm hover:underline hidden sm:block">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map(b => (
                <Link key={b.BOAT_ID} to={`/boats/${b.BOAT_ID}`} className="group card overflow-hidden hover:shadow-lg transition-all">
                  <div className="h-52 bg-gradient-to-br from-sky-100 to-blue-200 overflow-hidden">
                    {b.IMAGE_URL
                      ? <img src={b.IMAGE_URL} alt={b.NAME} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      : <div className="w-full h-full flex items-center justify-center text-6xl">🚢</div>}
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-gray-900 group-hover:text-primary transition-colors">{b.NAME}</h3>
                      <span className="bg-sky-50 text-primary text-xs font-semibold px-2.5 py-1 rounded-full">{b.BOAT_TYPE}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 mb-3">
                      <span className="flex items-center gap-1"><FiMapPin size={12} /> {b.LOCATION}</span>
                      <span className="flex items-center gap-1"><FiUsers size={12} /> {b.CAPACITY}</span>
                      {b.AVG_RATING > 0 && (
                        <span className="flex items-center gap-1 text-amber-500"><FiStar size={12} fill="currentColor" /> {Number(b.AVG_RATING).toFixed(1)}</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <span className="text-primary font-bold">PKR {Number(b.PRICE_PER_HOUR).toLocaleString()}<span className="text-xs font-normal text-gray-500">/hr</span></span>
                      <span className="text-sm font-medium text-gray-600 group-hover:text-primary transition-colors">Book Now →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <div className="text-center mt-8 sm:hidden">
              <Link to="/boats" className="btn-primary inline-block">View All Boats</Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary to-sky-600 text-white py-16 px-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready for your next adventure?</h2>
        <p className="text-sky-100 mb-8 text-lg">Join hundreds of happy customers who've explored Pakistan's waters with us.</p>
        <Link to="/boats" className="bg-white text-primary font-bold px-8 py-4 rounded-2xl hover:bg-sky-50 transition-all text-lg inline-block">
          Start Booking
        </Link>
      </section>
    </div>
  );
}
