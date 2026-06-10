import { useState, useEffect } from 'react';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import Spinner from '../../components/Spinner';
import { FiDollarSign, FiTrendingUp, FiCalendar, FiArrowUp, FiArrowDown } from 'react-icons/fi';

export default function AdminReports() {
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/admin/revenue'),
      api.get('/admin/dashboard'),
    ]).then(([rev, dash]) => {
      setMonthly(rev.data.monthly || []);
      setDashboard(dash.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-8"><Spinner text="Loading reports..." /></main>
    </div>
  );

  const stats = dashboard?.stats;
  const maxRevenue = Math.max(...monthly.map(m => Number(m.REVENUE)), 1);
  const chartHeight = 200;
  const currentMonth = monthly[0];
  const prevMonth = monthly[1];
  const trend = currentMonth && prevMonth
    ? ((Number(currentMonth.REVENUE) - Number(prevMonth.REVENUE)) / Number(prevMonth.REVENUE) * 100).toFixed(1)
    : null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Revenue Reports</h1>
          <div className="flex items-center gap-2 text-sm text-gray-500 bg-white px-4 py-2 rounded-xl border border-gray-100">
            <FiCalendar size={14} /> Last 12 Months
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center"><FiDollarSign /></div>
              <div>
                <p className="text-xs text-gray-400">This Month</p>
                <p className="text-xl font-bold text-gray-900">PKR {Number(currentMonth?.REVENUE || 0).toLocaleString()}</p>
              </div>
            </div>
            {trend && (
              <div className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {trend >= 0 ? <FiArrowUp size={14} /> : <FiArrowDown size={14} />}
                {Math.abs(trend)}% vs last month
              </div>
            )}
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><FiTrendingUp /></div>
              <div>
                <p className="text-xs text-gray-400">Total Transactions</p>
                <p className="text-xl font-bold text-gray-900">{currentMonth?.TRANSACTIONS || 0}</p>
              </div>
            </div>
            <p className="text-xs text-gray-400">this month</p>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-yellow-50 text-yellow-600 flex items-center justify-center"><FiCalendar /></div>
              <div>
                <p className="text-xs text-gray-400">Pending Bookings</p>
                <p className="text-xl font-bold text-gray-900">{stats?.PENDING_BOOKINGS || 0}</p>
              </div>
            </div>
            <p className="text-xs text-gray-400">Awaiting confirmation</p>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-bold text-gray-900 mb-6">Monthly Revenue Chart</h2>

          {monthly.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-3">📊</div>
              <p>No revenue data yet</p>
            </div>
          ) : (
            <>
              <div className="flex items-end gap-2 sm:gap-3 h-[200px]" style={{ height: chartHeight }}>
                {[...monthly].reverse().map((m, i) => {
                  const revenue = Number(m.REVENUE);
                  const height = (revenue / maxRevenue) * chartHeight;
                  return (
                    <div key={m.MONTH} className="flex-1 flex flex-col items-center gap-1 group relative">
                      <div className="absolute -top-8 text-xs bg-gray-900 text-white px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        PKR {revenue.toLocaleString()}
                      </div>
                      <div
                        className="w-full bg-gradient-to-t from-primary to-sky-300 rounded-t-lg cursor-pointer transition-all hover:opacity-80"
                        style={{ height: Math.max(height, 4) }}
                      />
                      <span className="text-[10px] text-gray-400 mt-1 -rotate-45 origin-left whitespace-nowrap">
                        {m.MONTH}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Month</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600">Revenue</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600">Transactions</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600">Avg/Transaction</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthly.map(m => {
                      const rev = Number(m.REVENUE);
                      const txns = Number(m.TRANSACTIONS);
                      return (
                        <tr key={m.MONTH} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-900">{m.MONTH}</td>
                          <td className="px-4 py-3 text-right text-primary font-bold">PKR {rev.toLocaleString()}</td>
                          <td className="px-4 py-3 text-right text-gray-700">{txns}</td>
                          <td className="px-4 py-3 text-right text-gray-700">
                            {txns > 0 ? `PKR ${Math.round(rev / txns).toLocaleString()}` : '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
