import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => {
    // Merge localStorage read status into notifications response
    if (res.data?.notifications) {
      const readIds = new Set(JSON.parse(localStorage.getItem('readNotifs') || '[]'));
      res.data.notifications = res.data.notifications.map(n => ({
        ...n,
        is_read: n.is_read || readIds.has(n.id),
      }));
    }
    return res;
  },
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Mark notifications as read (localStorage + backend)
export function markNotifsRead(ids) {
  const readIds = new Set(JSON.parse(localStorage.getItem('readNotifs') || '[]'));
  ids.forEach(id => readIds.add(id));
  localStorage.setItem('readNotifs', JSON.stringify([...readIds]));
  // Try backend too (silently fails if table doesn't exist)
  api.post('/notifications/read', { ids }).catch(() => {});
}

// Get unread count from cached data
export function getUnreadCount(notifications) {
  return (notifications || []).filter(n => !n.is_read).length;
}

export default api;
