import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import { FiSearch, FiCheck, FiX, FiRotateCcw } from 'react-icons/fi';

const statusColors = {
  paid: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  refunded: 'bg-red-100 text-red-700',
  failed: 'bg-gray-100 text-gray-700',
};

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchPayments = () => {
    api.get('/payments/all').then(res => setPayments(res.data.payments)).finally(() => setLoading(false));
  };
  useEffect(() => { fetchPayments(); }, []);

  const handleApprove = async (id) => {
    if (!confirm('Approve this payment? Booking will be confirmed.')) return;
    setActionLoading(id);
    try {
      await api.post(`/payments/${id}/approve`);
      toast.success('Payment approved — booking confirmed');
      fetchPayments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approve failed');
    } finally { setActionLoading(null); }
  };

  const handleReject = async (id) => {
    if (!confirm('Reject this payment? Reservation will be cancelled.')) return;
    setActionLoading(id);
    try {
      await api.post(`/payments/${id}/reject`);
      toast.success('Payment rejected — reservation cancelled');
      fetchPayments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reject failed');
    } finally { setActionLoading(null); }
  };

  const handleRefund = async (id) => {
    if (!confirm('Refund this payment? This will cancel the reservation.')) return;
    setActionLoading(id);
    try {
      await api.post(`/payments/${id}/refund`);
      toast.success('Payment refunded');
      fetchPayments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refund failed');
    } finally { setActionLoading(null); }
  };

  const filtered = payments.filter(p =>
    !search || p.BOAT_NAME?.toLowerCase().includes(search.toLowerCase()) ||
    p.FULL_NAME?.toLowerCase().includes(search.toLowerCase()) ||
    String(p.PAYMENT_ID) === search
  );

  const pendingCount = payments.filter(p => p.STATUS === 'pending').length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Payments Management</h1>
            {pendingCount > 0 && (
              <p className="text-sm text-yellow-600 mt-1 font-medium">{pendingCount} pending approval</p>
            )}
          </div>
          <div className="relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" size={16} />
            <input className="input-field pl-9 py-2 text-sm w-56" placeholder="Search by name, boat, or ID..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <div className="text-gray-500">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <div className="text-6xl mb-4">💳</div>
            <p className="text-xl font-medium">{payments.length === 0 ? 'No payments yet' : 'No matching payments'}</p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['ID', 'Customer', 'Boat', 'Amount', 'Method', 'Status', 'Date', 'Actions'].map(h => (
                      <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.PAYMENT_ID} className={`border-b border-gray-50 hover:bg-gray-50 ${p.STATUS === 'pending' ? 'bg-yellow-50/50' : ''}`}>
                      <td className="px-5 py-3 font-medium">#{p.PAYMENT_ID}</td>
                      <td className="px-5 py-3">
                        <div>
                          <p className="font-medium text-gray-900">{p.FULL_NAME}</p>
                          <p className="text-xs text-gray-400">{p.EMAIL}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3">{p.BOAT_NAME}</td>
                      <td className="px-5 py-3 text-primary font-bold">PKR {Number(p.AMOUNT).toLocaleString()}</td>
                      <td className="px-5 py-3 capitalize">{p.METHOD}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColors[p.STATUS]}`}>
                          {p.STATUS}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{p.PAID_AT ? new Date(p.PAID_AT).toLocaleDateString() : p.CREATED_AT ? new Date(p.CREATED_AT).toLocaleDateString() : '-'}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          {p.STATUS === 'pending' && (
                            <>
                              <button onClick={() => handleApprove(p.PAYMENT_ID)} disabled={actionLoading === p.PAYMENT_ID}
                                className="flex items-center gap-1 text-xs bg-green-100 text-green-700 hover:bg-green-200 px-2.5 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50">
                                <FiCheck size={13} /> Approve
                              </button>
                              <button onClick={() => handleReject(p.PAYMENT_ID)} disabled={actionLoading === p.PAYMENT_ID}
                                className="flex items-center gap-1 text-xs bg-red-100 text-red-700 hover:bg-red-200 px-2.5 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50">
                                <FiX size={13} /> Reject
                              </button>
                            </>
                          )}
                          {p.STATUS === 'paid' && (
                            <button onClick={() => handleRefund(p.PAYMENT_ID)} disabled={actionLoading === p.PAYMENT_ID}
                              className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium disabled:opacity-50">
                              <FiRotateCcw size={13} /> Refund
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="sm:hidden space-y-3 p-3">
              {filtered.map(p => (
                <div key={p.PAYMENT_ID} className={`border rounded-xl p-4 space-y-2 ${p.STATUS === 'pending' ? 'border-yellow-200 bg-yellow-50/50' : 'border-gray-100'}`}>
                  <div className="flex items-start justify-between">
                    <div className="font-semibold text-gray-900">{p.FULL_NAME}</div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColors[p.STATUS]}`}>
                      {p.STATUS}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-gray-500">Boat: <strong>{p.BOAT_NAME}</strong></span>
                    <span className="text-gray-500">Amount: <strong className="text-primary">PKR {Number(p.AMOUNT).toLocaleString()}</strong></span>
                    <span className="text-gray-500 capitalize">Method: <strong>{p.METHOD}</strong></span>
                    <span className="text-gray-500">Date: <strong>{p.PAID_AT ? new Date(p.PAID_AT).toLocaleDateString() : '-'}</strong></span>
                  </div>
                  {p.STATUS === 'pending' && (
                    <div className="flex gap-2 pt-1">
                      <button onClick={() => handleApprove(p.PAYMENT_ID)} disabled={actionLoading === p.PAYMENT_ID}
                        className="flex-1 flex items-center justify-center gap-1 text-sm bg-green-100 text-green-700 hover:bg-green-200 py-2 rounded-lg font-medium transition-colors disabled:opacity-50">
                        <FiCheck size={14} /> Approve
                      </button>
                      <button onClick={() => handleReject(p.PAYMENT_ID)} disabled={actionLoading === p.PAYMENT_ID}
                        className="flex-1 flex items-center justify-center gap-1 text-sm bg-red-100 text-red-700 hover:bg-red-200 py-2 rounded-lg font-medium transition-colors disabled:opacity-50">
                        <FiX size={14} /> Reject
                      </button>
                    </div>
                  )}
                  {p.STATUS === 'paid' && (
                    <button onClick={() => handleRefund(p.PAYMENT_ID)} disabled={actionLoading === p.PAYMENT_ID}
                      className="flex items-center justify-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium disabled:opacity-50 pt-1">
                      <FiRotateCcw size={14} /> Refund
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
