import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { markNotifsRead } from '../utils/api';
import Spinner from '../components/Spinner';
import { FiBell, FiChevronRight } from 'react-icons/fi';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notifications').then(res => {
      const notifs = res.data.notifications || [];
      setNotifications(notifs);
      const unreadIds = notifs.filter(n => !n.is_read).map(n => n.id);
      if (unreadIds.length > 0) markNotifsRead(unreadIds);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading notifications..." />;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center">
          <FiBell size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500">Your recent activity and updates</p>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-4">🔔</div>
          <p className="text-lg font-medium text-gray-500">No notifications yet</p>
          <p className="text-sm mt-1">Your booking alerts and updates will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <Link key={n.id} to={n.link}
              className={`card p-4 flex items-center gap-4 hover:shadow-md transition-all group ${!n.is_read ? 'ring-2 ring-primary/10 bg-primary/[0.02]' : ''}`}>
              <span className="text-2xl">{n.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`text-sm ${n.is_read ? 'text-gray-600' : 'text-gray-900 font-semibold'}`}>{n.message}</p>
                  {!n.is_read && <span className="w-2 h-2 bg-primary rounded-full shrink-0" />}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(n.created_at).toLocaleDateString()} · {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <FiChevronRight className="text-gray-300 group-hover:text-primary transition-colors shrink-0" size={18} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
