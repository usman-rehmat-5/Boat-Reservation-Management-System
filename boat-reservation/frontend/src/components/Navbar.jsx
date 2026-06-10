import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiAnchor, FiUser, FiLogOut, FiMenu, FiX, FiSearch, FiBell, FiMapPin } from 'react-icons/fi';
import { useState, useEffect, useRef } from 'react';
import api, { getUnreadCount } from '../utils/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const searchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = () => {
      api.get('/notifications').then(res => {
        const unread = getUnreadCount(res.data.notifications);
        setUnreadCount(unread);
      }).catch(() => {});
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Clear badge when visiting notifications page
  useEffect(() => {
    if (location.pathname === '/notifications') setUnreadCount(0);
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (search.trim().length >= 2) {
        try {
          const res = await api.get('/boats/suggestions', { params: { q: search.trim() } });
          setSuggestions(res.data.suggestions || []);
          setShowSuggestions(true);
        } catch {
          setSuggestions([]);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/search?q=${encodeURIComponent(search.trim())}`);
      setSearch('');
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (boat) => {
    navigate(`/boats/${boat.BOAT_ID}`);
    setSearch('');
    setShowSuggestions(false);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-100/80 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-primary font-bold text-xl shrink-0 group">
          <div className="w-9 h-9 gradient-primary rounded-xl flex items-center justify-center text-white shadow-md shadow-primary/20 group-hover:shadow-lg group-hover:shadow-primary/30 transition-shadow">
            <FiAnchor size={18} />
          </div>
          <span className="hidden sm:inline">Boat Reserve</span>
        </Link>

        {/* Search Bar with Autocomplete */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-md mx-6 relative" ref={searchRef}>
          <div className="relative w-full">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-gray-50/50 hover:bg-gray-50 transition-colors"
              placeholder="Search boats, locations, types..." value={search}
              onChange={e => setSearch(e.target.value)} onFocus={() => suggestions.length > 0 && setShowSuggestions(true)} />
          </div>
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl shadow-black/5 z-50 overflow-hidden animate-scale-in">
              {suggestions.map(b => (
                <button key={b.BOAT_ID} type="button" onClick={() => selectSuggestion(b)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-sky-50/80 text-left transition-colors border-b border-gray-50 last:border-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-100 to-blue-200 flex items-center justify-center shrink-0 overflow-hidden ring-1 ring-black/5">
                    {b.IMAGE_URL
                      ? <img src={b.IMAGE_URL} alt="" className="w-full h-full object-cover" />
                      : <span className="text-lg">🚢</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900 truncate">{b.NAME}</div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>{b.BOAT_TYPE}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><FiMapPin size={10} /> {b.LOCATION}</span>
                    </div>
                  </div>
                  <div className="text-xs font-semibold gradient-text">PKR {Number(b.PRICE_PER_HOUR).toLocaleString()}</div>
                </button>
              ))}
              <button type="submit" className="w-full text-center text-sm text-primary font-medium py-3 hover:bg-sky-50/80 border-t border-gray-50 transition-colors">
                See all results for "<span className="font-semibold">{search}</span>"
              </button>
            </div>
          )}
        </form>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          <Link to="/boats" className={`px-3 py-2 rounded-lg font-medium text-sm transition-all ${isActive('/boats') || isActive('/search') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:text-primary hover:bg-gray-50'}`}>Browse</Link>
          <Link to="/about" className={`px-3 py-2 rounded-lg font-medium text-sm transition-all ${isActive('/about') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:text-primary hover:bg-gray-50'}`}>About</Link>
          <Link to="/contact" className={`px-3 py-2 rounded-lg font-medium text-sm transition-all ${isActive('/contact') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:text-primary hover:bg-gray-50'}`}>Contact</Link>
          <div className="w-px h-5 bg-gray-200 mx-2" />
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link to="/admin" className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${isActive('/admin') ? 'bg-amber-50 text-accent-dark' : 'text-accent hover:text-accent-dark hover:bg-amber-50'}`}>Admin</Link>
              )}
              <Link to="/notifications" className="relative p-2 rounded-lg text-gray-500 hover:text-primary hover:bg-gray-50 transition-all" title="Notifications">
                <FiBell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 shadow-sm">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
              <Link to="/my-reservations" className={`px-3 py-2 rounded-lg font-medium text-sm transition-all ${isActive('/my-reservations') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:text-primary hover:bg-gray-50'}`}>Bookings</Link>
              <Link to="/my-reviews" className={`px-3 py-2 rounded-lg font-medium text-sm transition-all ${isActive('/my-reviews') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:text-primary hover:bg-gray-50'}`}>Reviews</Link>
              <Link to="/profile" className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-all ${isActive('/profile') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:text-primary hover:bg-gray-50'}`}>
                <div className="w-6 h-6 gradient-primary rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                {user.name?.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-red-500 hover:bg-red-50 font-medium text-sm transition-all ml-1">
                <FiLogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${isActive('/login') ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:text-primary hover:bg-gray-50'}`}>Login</Link>
              <Link to="/register" className="gradient-primary text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:shadow-lg hover:shadow-primary/25 active:scale-[0.97] transition-all ml-1">Sign Up</Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100 transition-colors" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden border-t border-gray-100/80 bg-white/95 backdrop-blur-lg overflow-hidden transition-all duration-300 ${menuOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-4 py-4 flex flex-col gap-1">
          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="relative mb-3" ref={mobileSearchRef}>
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-gray-50/50"
              placeholder="Search boats, locations..." value={search} onChange={e => { setSearch(e.target.value); setShowSuggestions(true); }} />
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden">
                {suggestions.map(b => (
                  <button key={b.BOAT_ID} type="button" onClick={() => { selectSuggestion(b); setMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-sky-50 text-left transition-colors border-b border-gray-50 last:border-0">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-100 to-blue-200 flex items-center justify-center shrink-0 overflow-hidden">
                      {b.IMAGE_URL ? <img src={b.IMAGE_URL} alt="" className="w-full h-full object-cover" /> : <span className="text-sm">🚢</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-gray-900 truncate">{b.NAME}</div>
                      <div className="text-xs text-gray-500">{b.BOAT_TYPE} • {b.LOCATION}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </form>
          <MobileNavItem to="/boats" active={isActive('/boats')} onClick={() => setMenuOpen(false)}>Browse Boats</MobileNavItem>
          <MobileNavItem to="/about" active={isActive('/about')} onClick={() => setMenuOpen(false)}>About</MobileNavItem>
          <MobileNavItem to="/contact" active={isActive('/contact')} onClick={() => setMenuOpen(false)}>Contact</MobileNavItem>
          <div className="h-px bg-gray-100 my-2" />
          {user ? (
            <>
              {user.role === 'admin' && (
                <MobileNavItem to="/admin" active={isActive('/admin')} accent onClick={() => setMenuOpen(false)}>Admin Panel</MobileNavItem>
              )}
              <MobileNavItem to="/notifications" active={isActive('/notifications')} onClick={() => setMenuOpen(false)}>
                Notifications {unreadCount > 0 && <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5">{unreadCount}</span>}
              </MobileNavItem>
              <MobileNavItem to="/my-reservations" active={isActive('/my-reservations')} onClick={() => setMenuOpen(false)}>My Bookings</MobileNavItem>
              <MobileNavItem to="/my-reviews" active={isActive('/my-reviews')} onClick={() => setMenuOpen(false)}>Reviews</MobileNavItem>
              <MobileNavItem to="/my-payments" active={isActive('/my-payments')} onClick={() => setMenuOpen(false)}>Payments</MobileNavItem>
              <MobileNavItem to="/profile" active={isActive('/profile')} onClick={() => setMenuOpen(false)}>Profile</MobileNavItem>
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="flex items-center gap-2 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 font-medium text-sm transition-all w-full text-left">
                <FiLogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <MobileNavItem to="/login" active={isActive('/login')} onClick={() => setMenuOpen(false)}>Login</MobileNavItem>
              <Link to="/register" className="gradient-primary text-white text-center px-4 py-3 rounded-xl font-semibold text-sm mt-1" onClick={() => setMenuOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function MobileNavItem({ to, active, accent, children, onClick }) {
  const base = 'flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm transition-all w-full';
  const style = accent
    ? `${base} ${active ? 'bg-amber-50 text-accent-dark' : 'text-accent hover:bg-amber-50'}`
    : `${base} ${active ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-50'}`;
  return <Link to={to} className={style} onClick={onClick}>{children}</Link>;
}
