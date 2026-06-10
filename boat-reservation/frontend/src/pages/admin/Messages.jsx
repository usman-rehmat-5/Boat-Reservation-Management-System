import { useState, useEffect } from 'react';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import { FiMail, FiUser, FiCheck, FiEye } from 'react-icons/fi';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchMessages = () => {
    api.get('/admin/messages').then(res => {
      setMessages(res.data.messages || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchMessages(); }, []);

  const markRead = async (id) => {
    await api.put(`/admin/messages/${id}/read`);
    fetchMessages();
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-2xl font-bold mb-8">Contact Messages</h1>

        {loading ? <div className="text-gray-500">Loading...</div> : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-2">
              {messages.length === 0 ? (
                <div className="card p-6 text-center text-gray-400">No messages yet</div>
              ) : messages.map(m => (
                <div key={m.CONTACT_ID}
                  onClick={() => { setSelected(m); if (!m.IS_READ) markRead(m.CONTACT_ID); }}
                  className={`card p-4 cursor-pointer transition-all hover:shadow-md ${selected?.CONTACT_ID === m.CONTACT_ID ? 'ring-2 ring-primary' : ''} ${!m.IS_READ ? 'border-l-4 border-l-primary bg-sky-50' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900 truncate flex items-center gap-2">
                        {!m.IS_READ && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                        {m.NAME}
                      </div>
                      <div className="text-xs text-gray-400 truncate">{m.SUBJECT}</div>
                      <div className="text-xs text-gray-400">{new Date(m.CREATED_AT).toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-2">
              {selected ? (
                <div className="card p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">{selected.SUBJECT}</h2>
                      <p className="text-sm text-gray-500 mt-1">
                        From: {selected.NAME} ({selected.EMAIL})
                      </p>
                      <p className="text-xs text-gray-400">{new Date(selected.CREATED_AT).toLocaleString()}</p>
                    </div>
                    {!selected.IS_READ && (
                      <span className="text-xs bg-primary text-white px-3 py-1 rounded-full font-medium">New</span>
                    )}
                  </div>
                  <div className="bg-gray-50 rounded-xl p-5 text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {selected.MESSAGE}
                  </div>
                </div>
              ) : (
                <div className="card p-10 text-center text-gray-400 flex flex-col items-center gap-3">
                  <FiMail size={40} />
                  <p>Select a message to read</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
