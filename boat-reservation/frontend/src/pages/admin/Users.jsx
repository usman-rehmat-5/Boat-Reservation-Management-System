import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import { FiShield, FiShieldOff } from 'react-icons/fi';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    api.get('/admin/users').then(res => setUsers(res.data.users)).finally(() => setLoading(false));
  };
  useEffect(() => { fetchUsers(); }, []);

  const toggleBan = async (id, name, isBanned) => {
    if (!confirm(`${isBanned ? 'Unban' : 'Ban'} ${name}?`)) return;
    try {
      await api.put(`/admin/users/${id}/ban`);
      toast.success(`User ${isBanned ? 'unbanned' : 'banned'}`);
      fetchUsers();
    } catch { toast.error('Action failed'); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-2xl font-bold mb-8">Manage Users</h1>

        {loading ? <div className="text-gray-500">Loading...</div> : (
          <div className="card overflow-hidden">
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['User', 'Email', 'Phone', 'Role', 'Verified', 'Joined', 'Action'].map(h => (
                      <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.USER_ID} className={`border-b border-gray-50 hover:bg-gray-50 ${u.IS_BANNED ? 'opacity-60' : ''}`}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
                            {u.FULL_NAME?.[0]}
                          </div>
                          <span className="font-medium">{u.FULL_NAME}</span>
                          {u.IS_BANNED ? <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Banned</span> : null}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{u.EMAIL}</td>
                      <td className="px-5 py-3 text-gray-500">{u.PHONE || '-'}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${u.ROLE === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-sky-50 text-sky-700'}`}>
                          {u.ROLE}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-semibold ${u.IS_VERIFIED ? 'text-green-600' : 'text-gray-400'}`}>
                          {u.IS_VERIFIED ? '✓ Yes' : '✗ No'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{new Date(u.CREATED_AT).toLocaleDateString()}</td>
                      <td className="px-5 py-3">
                        {u.ROLE !== 'admin' && (
                          <button onClick={() => toggleBan(u.USER_ID, u.FULL_NAME, u.IS_BANNED)}
                            className={`flex items-center gap-1 text-xs font-medium ${u.IS_BANNED ? 'text-green-600 hover:text-green-700' : 'text-red-500 hover:text-red-600'}`}>
                            {u.IS_BANNED ? <><FiShield size={13} /> Unban</> : <><FiShieldOff size={13} /> Ban</>}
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
              {users.map(u => (
                <div key={u.USER_ID} className={`border border-gray-100 rounded-xl p-4 space-y-2 ${u.IS_BANNED ? 'opacity-60' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold shrink-0">
                        {u.FULL_NAME?.[0]}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{u.FULL_NAME}</div>
                        <div className="text-xs text-gray-400">{u.EMAIL}</div>
                      </div>
                    </div>
                    {u.IS_BANNED && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Banned</span>}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">{u.PHONE || '-'}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${u.ROLE === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-sky-50 text-sky-700'}`}>
                        {u.ROLE}
                      </span>
                      <span className={`text-xs font-semibold ${u.IS_VERIFIED ? 'text-green-600' : 'text-gray-400'}`}>
                        {u.IS_VERIFIED ? '✓' : '✗'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>Joined: {new Date(u.CREATED_AT).toLocaleDateString()}</span>
                    {u.ROLE !== 'admin' && (
                      <button onClick={() => toggleBan(u.USER_ID, u.FULL_NAME, u.IS_BANNED)}
                        className={`font-medium ${u.IS_BANNED ? 'text-green-600' : 'text-red-500'}`}>
                        {u.IS_BANNED ? 'Unban' : 'Ban'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
