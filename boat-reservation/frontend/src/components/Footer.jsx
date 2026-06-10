import { Link } from 'react-router-dom';
import { FiAnchor, FiMail, FiMapPin, FiPhone, FiGithub, FiTwitter, FiInstagram } from 'react-icons/fi';
import { useState } from 'react';
import { toast } from 'react-hot-toast';

export default function Footer() {
  const [email, setEmail] = useState('');

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (email) {
      toast.success('Subscribed to newsletter!');
      setEmail('');
    }
  };

  return (
    <footer className="bg-secondary text-gray-400 mt-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/5 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link to="/" className="flex items-center gap-2.5 text-white font-bold text-xl mb-4 group">
              <div className="w-9 h-9 bg-gradient-to-br from-primary to-primary-dark rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                <FiAnchor size={18} />
              </div>
              Boat Reserve
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed mb-5">
              Pakistan's premier boat booking platform. Discover and book speedboats, yachts, and houseboats across the country's most beautiful waterways.
            </p>
            <div className="flex items-center gap-3">
              {[
                { icon: FiGithub, href: 'https://github.com/repos' },
                { icon: FiTwitter, href: '#' },
                { icon: FiInstagram, href: '#' },
              ].map((s, i) => (
                <a key={i} href={s.href} className="w-9 h-9 rounded-xl bg-white/5 hover:bg-primary/20 flex items-center justify-center text-gray-400 hover:text-primary transition-all duration-200">
                  <s.icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-3">
              {[
                { to: '/boats', label: 'Browse Boats' },
                { to: '/about', label: 'About Us' },
                { to: '/contact', label: 'Contact' },
                { to: '/faq', label: 'FAQ' },
              ].map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-gray-400 hover:text-primary transition-colors duration-200 flex items-center gap-2 group">
                    <span className="w-1 h-1 rounded-full bg-gray-600 group-hover:bg-primary transition-colors" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer */}
          <div className="lg:col-span-2">
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Customer</h4>
            <ul className="space-y-3">
              {[
                { to: '/my-reservations', label: 'My Bookings' },
                { to: '/my-payments', label: 'My Payments' },
                { to: '/profile', label: 'My Profile' },
                { to: '/terms', label: 'Terms & Conditions' },
              ].map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-gray-400 hover:text-primary transition-colors duration-200 flex items-center gap-2 group">
                    <span className="w-1 h-1 rounded-full bg-gray-600 group-hover:bg-primary transition-colors" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="lg:col-span-4">
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact & Updates</h4>
            <div className="space-y-3 mb-5">
              {[
                { icon: FiPhone, text: '03027293877' },
                { icon: FiMail, text: 'usman.uet512@gmail.com' },
                { icon: FiMapPin, text: 'Lahore, Pakistan' },
              ].map((c, i) => (
                <div key={i} className="flex items-center gap-3 text-sm text-gray-400">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                    <c.icon size={14} className="text-primary" />
                  </div>
                  <span>{c.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleNewsletter} className="flex gap-2">
              <input type="email" placeholder="Your email" value={email} onChange={e => setEmail(e.target.value)}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all" />
              <button type="submit" className="gradient-primary text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary/25 active:scale-[0.97] transition-all shrink-0">
                <FiMail size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Boat Reserve. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/terms" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
