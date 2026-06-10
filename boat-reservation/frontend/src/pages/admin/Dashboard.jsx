import { useState, useEffect } from 'react';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import { FiCalendar, FiDollarSign, FiUsers, FiAnchor } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(res => setData(res.data)).finally(() => setLoading(false));
    api.get('/admin/revenue').then(res => setRevenue(res.data.monthly || []));
  }, []);

  const stats = data?.stats;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-2xl font-bold mb-8">Dashboard</h1>

        {loading ? <div className="text-gray-500">Loading...</div> : (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
              {[
                { label: 'Bookings Today', value: stats?.BOOKINGS_TODAY || 0, icon: <FiCalendar />, color: 'bg-blue-50 text-blue-600' },
                { label: 'This Month', value: stats?.BOOKINGS_THIS_MONTH || 0, icon: <FiCalendar />, color: 'bg-green-50 text-green-600' },
                { label: 'Revenue (Month)', value: `PKR ${Number(stats?.REVENUE_THIS_MONTH || 0).toLocaleString()}`, icon: <FiDollarSign />, color: 'bg-yellow-50 text-yellow-600' },
                { label: 'Total Customers', value: stats?.TOTAL_CUSTOMERS || 0, icon: <FiUsers />, color: 'bg-purple-50 text-purple-600' },
                { label: 'Active Boats', value: stats?.ACTIVE_BOATS || 0, icon: <FiAnchor />, color: 'bg-sky-50 text-sky-600' },
                { label: 'Pending Bookings', value: stats?.PENDING_BOOKINGS || 0, icon: <FiCalendar />, color: 'bg-orange-50 text-orange-600' },
              ].map(s => (
                <div key={s.label} className="card p-5 flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${s.color}`}>{s.icon}</div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{s.value}</div>
                    <div className="text-sm text-gray-500">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Monthly Revenue Chart */}
            <div className="card p-6 mb-8">
              <h2 className="font-bold text-gray-900 mb-4">Monthly Revenue</h2>
              {revenue.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[...revenue].reverse()} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="MONTH" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `PKR ${(v / 1000).toFixed(0)}k`} />
                      <Tooltip formatter={(value) => [`PKR ${Number(value).toLocaleString()}`, 'Revenue']} />
                      <Bar dataKey="REVENUE" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-gray-400 text-sm py-8 text-center">No revenue data yet</div>
              )}
            </div>

            {/* Recent Bookings */}
            <div className="card overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 font-bold text-gray-900">Recent Bookings</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      {['ID', 'Customer', 'Boat', 'Date', 'Amount', 'Status'].map(h => (
                        <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data?.recentBookings?.map(b => (
                      <tr key={b.RESERVATION_ID} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="px-5 py-3 font-medium">#{b.RESERVATION_ID}</td>
                        <td className="px-5 py-3">{b.CUSTOMER_NAME}</td>
                        <td className="px-5 py-3">{b.BOAT_NAME}</td>
                        <td className="px-5 py-3 text-gray-500">{new Date(b.START_DATETIME).toLocaleDateString()}</td>
                        <td className="px-5 py-3 text-primary font-semibold">PKR {Number(b.TOTAL_AMOUNT).toLocaleString()}</td>
                        <td className="px-5 py-3">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            b.RESERVATION_STATUS === 'confirmed' ? 'bg-green-100 text-green-700'
                            : b.RESERVATION_STATUS === 'cancelled' ? 'bg-red-100 text-red-700'
                            : 'bg-yellow-100 text-yellow-700'}`}>
                            {b.RESERVATION_STATUS}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
