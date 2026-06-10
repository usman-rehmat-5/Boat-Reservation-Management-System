import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-hot-toast';
import { FiDownload } from 'react-icons/fi';

export default function MyPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/payments/my').then(res => setPayments(res.data.payments)).finally(() => setLoading(false));
  }, []);

  const downloadInvoice = async (id) => {
    try {
      const res = await api.get(`/payments/invoice/${id}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `invoice-${id}.pdf`; a.click();
    } catch { toast.error('Invoice unavailable'); }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-6 py-20 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold mb-8">My Payments</h1>

      {payments.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-6xl mb-4">💳</div>
          <p className="text-xl font-medium">No payments yet</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Boat</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Amount</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Method</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Date</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.PAYMENT_ID} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3 font-medium">{p.BOAT_NAME}</td>
                    <td className="px-5 py-3 text-primary font-bold">PKR {Number(p.AMOUNT).toLocaleString()}</td>
                    <td className="px-5 py-3 capitalize">{p.METHOD}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${p.STATUS === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {p.STATUS}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{p.PAID_AT ? new Date(p.PAID_AT).toLocaleDateString() : '-'}</td>
                    <td className="px-5 py-3">
                      {p.STATUS === 'paid' && (
                        <button onClick={() => downloadInvoice(p.PAYMENT_ID)}
                          className="flex items-center gap-1 text-xs text-primary hover:underline font-medium">
                          <FiDownload size={13} /> Invoice
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Mobile cards */}
          <div className="sm:hidden space-y-3 p-3">
            {payments.map(p => (
              <div key={p.PAYMENT_ID} className="border border-gray-100 rounded-xl p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div className="font-semibold text-gray-900">{p.BOAT_NAME}</div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${p.STATUS === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {p.STATUS}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-gray-500">Amount: <strong className="text-primary">PKR {Number(p.AMOUNT).toLocaleString()}</strong></span>
                  <span className="text-gray-500 capitalize">Method: <strong>{p.METHOD}</strong></span>
                  <span className="text-gray-500">Date: <strong>{p.PAID_AT ? new Date(p.PAID_AT).toLocaleDateString() : '-'}</strong></span>
                  {p.STATUS === 'paid' && (
                    <button onClick={() => downloadInvoice(p.PAYMENT_ID)}
                      className="text-xs text-primary hover:underline font-medium text-left">
                      <FiDownload size={13} className="inline" /> Invoice
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
