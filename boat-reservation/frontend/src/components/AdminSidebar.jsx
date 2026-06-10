import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiAnchor, FiGrid, FiAnchor as FiBoat, FiCalendar, FiUsers, FiLogOut, FiMenu, FiX, FiBarChart2, FiMail, FiStar, FiCreditCard, FiSettings } from 'react-icons/fi';
import { useState } from 'react';

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: <FiGrid /> },
  { path: '/admin/boats', label: 'Boats', icon: <FiBoat /> },
  { path: '/admin/bookings', label: 'Bookings', icon: <FiCalendar /> },
  { path: '/admin/reviews', label: 'Reviews', icon: <FiStar /> },
  { path: '/admin/payments', label: 'Payments', icon: <FiCreditCard /> },
  { path: '/admin/users', label: 'Users', icon: <FiUsers /> },
  { path: '/admin/messages', label: 'Messages', icon: <FiMail /> },
  { path: '/admin/reports', label: 'Reports', icon: <FiBarChart2 /> },
  { path: '/admin/settings', label: 'Settings', icon: <FiSettings /> },
];

export default function AdminSidebar() {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <>
      <div className="flex items-center justify-between gap-2 p-6 border-b border-white/10 font-bold text-xl">
        <div className="flex items-center gap-2"><FiAnchor /> Boat Reserve</div>
        <button className="lg:hidden text-white" onClick={() => setOpen(false)}><FiX size={22} /></button>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => (
          <Link key={item.path} to={item.path} onClick={() => setOpen(false)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${pathname === item.path ? 'bg-primary text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
            {item.icon} {item.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10 space-y-2">
        <Link to="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors w-full px-4 py-2 rounded-lg hover:bg-white/5">
          <FiAnchor /> View Site
        </Link>
        <button onClick={() => { logout(); navigate('/login'); }}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors w-full px-4 py-2 rounded-lg hover:bg-white/5">
          <FiLogOut /> Logout
        </button>
      </div>
    </>
  );

  return (
    <>
      <button className="lg:hidden fixed top-4 left-4 z-50 bg-secondary text-white p-2.5 rounded-xl shadow-lg" onClick={() => setOpen(true)}>
        <FiMenu size={22} />
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 bg-secondary text-white min-h-screen flex-col shrink-0">
        {sidebar}
      </aside>

      {/* Mobile overlay sidebar */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 w-64 bg-secondary text-white min-h-screen flex flex-col shadow-2xl animate-slide-in">
            {sidebar}
          </aside>
        </div>
      )}
    </>
  );
}
