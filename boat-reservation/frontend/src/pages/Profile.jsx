import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import {
  FiUser, FiMail, FiPhone, FiEdit2, FiCamera, FiCalendar,
  FiShield, FiLock, FiCheckCircle, FiEye, FiAnchor,
  FiClock, FiCheck, FiX, FiDollarSign, FiActivity,
  FiChevronRight, FiKey,
} from 'react-icons/fi';

const tabs = [
  { id: 'info', label: 'Profile Info', icon: FiUser },
  { id: 'activity', label: 'Activity', icon: FiActivity },
  { id: 'security', label: 'Security', icon: FiLock },
];

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
};

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('info');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ full_name: '', phone: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reservations, setReservations] = useState([]);
  const [resLoading, setResLoading] = useState(true);

  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwVisible, setPwVisible] = useState(false);

  const fileRef = useRef(null);
  const profileFetched = useRef(false);

  useEffect(() => {
    if (profileFetched.current) return;
    profileFetched.current = true;
    api.get('/auth/profile').then(res => {
      setProfile(res.data.user);
      setForm({ full_name: res.data.user.FULL_NAME, phone: res.data.user.PHONE || '' });
    });
  }, []);

  useEffect(() => {
    if (activeTab === 'activity') {
      api.get('/reservations/my').then(res => {
        setReservations(res.data.reservations || []);
      }).catch(() => {}).finally(() => setResLoading(false));
    }
  }, [activeTab]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('full_name', form.full_name);
      fd.append('phone', form.phone);
      if (file) fd.append('profile_pic', file);
      await api.put('/auth/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Profile updated successfully');
      setEditing(false);
      setFile(null);
      setPreview(null);
      const res = await api.get('/auth/profile');
      setProfile(res.data.user);
    } catch { toast.error('Failed to update profile'); }
    finally { setLoading(false); }
  };

  const handleCancel = () => {
    setEditing(false);
    setFile(null);
    setPreview(null);
    setForm({ full_name: profile.FULL_NAME, phone: profile.PHONE || '' });
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      return toast.error('Passwords do not match');
    }
    if (pwForm.new_password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    setPwLoading(true);
    try {
      await api.put('/auth/change-password', {
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      });
      toast.success('Password changed successfully');
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
      setPwVisible(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setPwLoading(false); }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const formatCurrency = (amount) => `PKR ${Number(amount).toLocaleString()}`;

  const stats = reservations.length > 0 ? {
    total: reservations.length,
    completed: reservations.filter(r => r.STATUS?.toLowerCase() === 'completed').length,
    pending: reservations.filter(r => r.STATUS?.toLowerCase() === 'pending').length,
    cancelled: reservations.filter(r => r.STATUS?.toLowerCase() === 'cancelled').length,
    totalSpent: reservations
      .filter(r => r.STATUS !== 'cancelled')
      .reduce((sum, r) => sum + Number(r.TOTAL_AMOUNT || 0), 0),
  } : null;

  const recentReservations = reservations.slice(0, 4);

  if (!profile) return <Spinner text="Loading profile..." />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your account and view activity</p>
        </div>
        {!editing && activeTab === 'info' && (
          <button onClick={() => setEditing(true)} className="btn-outline flex items-center gap-2 text-sm self-start">
            <FiEdit2 size={14} /> Edit Profile
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-8 bg-gray-100 p-1 rounded-xl w-fit">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => { setActiveTab(tab.id); setEditing(false); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}>
              <Icon size={15} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'info' && (
        <ProfileInfoTab
          profile={profile}
          editing={editing}
          form={form}
          setForm={setForm}
          fileRef={fileRef}
          preview={preview}
          handleFileChange={handleFileChange}
          handleSave={handleSave}
          handleCancel={handleCancel}
          loading={loading}
          formatDate={formatDate}
        />
      )}

      {activeTab === 'activity' && (
        <ActivityTab
          resLoading={resLoading}
          stats={stats}
          reservations={reservations}
          recentReservations={recentReservations}
          formatDate={formatDate}
          formatCurrency={formatCurrency}
        />
      )}

      {activeTab === 'security' && (
        <SecurityTab
          profile={profile}
          pwForm={pwForm}
          setPwForm={setPwForm}
          pwLoading={pwLoading}
          pwVisible={pwVisible}
          setPwVisible={setPwVisible}
          handleChangePassword={handleChangePassword}
        />
      )}
    </div>
  );
}

function ProfileInfoTab({
  profile, editing, form, setForm, fileRef, preview,
  handleFileChange, handleSave, handleCancel, loading, formatDate,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Cover */}
      <div className="relative">
        <div className="h-28 sm:h-36 bg-gradient-to-r from-primary via-sky-400 to-sky-300" />
        <div className="px-6 sm:px-8 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 sm:-mt-14">
            <div className="relative group">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl border-4 border-white bg-gray-100 shadow-md overflow-hidden">
                {(preview || profile.PROFILE_PIC) ? (
                  <img src={preview || profile.PROFILE_PIC} className="w-full h-full object-cover" alt="" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary to-sky-400 text-white text-3xl font-bold">
                    {profile.FULL_NAME?.[0]}
                  </div>
                )}
              </div>
              {editing && (
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <FiCamera className="text-white" size={22} />
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </div>
            <div className="sm:pb-1 flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">{profile.FULL_NAME}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-sky-50 text-primary px-2.5 py-1 rounded-full capitalize">
                  <FiShield size={11} /> {profile.ROLE}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                  <FiCalendar size={11} /> Joined {formatDate(profile.created_at)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      {!editing ? (
        <div className="px-6 sm:px-8 pb-8 space-y-0 divide-y divide-gray-100">
          {[
            { icon: FiUser, label: 'Full Name', value: profile.FULL_NAME },
            { icon: FiMail, label: 'Email', value: profile.EMAIL },
            { icon: FiPhone, label: 'Phone', value: profile.PHONE || 'Not set' },
          ].map(item => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-4 py-4">
                <div className="w-9 h-9 rounded-lg bg-sky-50 flex items-center justify-center text-primary shrink-0">
                  <Icon size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">{item.label}</p>
                  <p className="text-gray-900 font-medium truncate">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleSave} className="px-6 sm:px-8 pb-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
            <input className="input-field" value={form.full_name}
              onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
            <input className="input-field" value={form.phone}
              onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="Enter your phone number" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input className="input-field bg-gray-50 text-gray-400 cursor-not-allowed" value={profile.EMAIL} disabled />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary min-w-[130px] flex items-center justify-center gap-2">
              {loading ? <><div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> Saving...</> : 'Save Changes'}
            </button>
            <button type="button" onClick={handleCancel} className="btn-outline">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}

function ActivityTab({ resLoading, stats, reservations, recentReservations, formatDate, formatCurrency }) {
  if (resLoading) return <Spinner text="Loading activity..." />;

  const statCards = stats ? [
    { label: 'Total Trips', value: stats.total, icon: FiAnchor, color: 'text-primary', bg: 'bg-sky-50' },
    { label: 'Completed', value: stats.completed, icon: FiCheck, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Pending', value: stats.pending, icon: FiClock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Total Spent', value: formatCurrency(stats.totalSpent), icon: FiDollarSign, color: 'text-primary', bg: 'bg-sky-50' },
  ] : null;

  return (
    <>
      {/* Stats */}
      {statCards && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map(card => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{card.label}</span>
                  <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center ${card.color}`}>
                    <Icon size={15} />
                  </div>
                </div>
                <p className={`text-xl sm:text-2xl font-bold text-gray-900 ${card.label === 'Total Spent' ? 'text-sm sm:text-lg' : ''}`}>
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent Reservations */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 sm:px-8 py-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-900">Recent Activity</h3>
          {reservations.length > 4 && (
            <Link to="/my-reservations" className="text-sm text-primary hover:text-sky-600 font-medium flex items-center gap-1">
              View All <FiChevronRight size={14} />
            </Link>
          )}
        </div>
        {recentReservations.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <FiAnchor className="mx-auto mb-3" size={32} />
            <p className="font-medium text-gray-500">No trips yet</p>
            <Link to="/boats" className="btn-primary inline-block mt-4 text-sm">Browse Boats</Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentReservations.map(r => (
              <Link key={r.RESERVATION_ID} to={`/my-reservations/${r.RESERVATION_ID}`}
                className="flex items-center gap-4 px-6 sm:px-8 py-4 hover:bg-gray-50 transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center text-lg shrink-0 overflow-hidden">
                  {r.IMAGE_URL ? <img src={r.IMAGE_URL} className="w-full h-full object-cover" /> : <FiAnchor size={18} className="text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{r.BOAT_NAME}</p>
                  <p className="text-xs text-gray-400">{formatDate(r.START_DATETIME)}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColors[r.STATUS?.toLowerCase()]}`}>
                    {r.STATUS}
                  </span>
                  <p className="text-sm font-semibold text-gray-900 mt-1">{formatCurrency(r.TOTAL_AMOUNT)}</p>
                </div>
                <FiChevronRight className="text-gray-300 group-hover:text-primary transition-colors shrink-0" size={16} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function SecurityTab({ profile, pwForm, setPwForm, pwLoading, pwVisible, setPwVisible, handleChangePassword }) {
  return (
    <div className="space-y-6">
      {/* Email */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600 shrink-0">
            <FiMail size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-400 font-medium">Email Address</p>
            <p className="text-gray-900 font-medium truncate">{profile.EMAIL}</p>
          </div>
          <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
            <FiCheckCircle size={12} /> Verified
          </span>
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center text-primary shrink-0">
            <FiKey size={18} />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Password</h3>
            <p className="text-sm text-gray-400">Update your password regularly</p>
          </div>
          <button onClick={() => setPwVisible(v => !v)} className="ml-auto btn-outline text-sm py-2">
            {pwVisible ? 'Cancel' : 'Change Password'}
          </button>
        </div>

        {pwVisible && (
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Password</label>
              <input type="password" className="input-field" placeholder="Enter current password" required
                value={pwForm.current_password}
                onChange={e => setPwForm(p => ({ ...p, current_password: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
              <input type="password" className="input-field" placeholder="At least 6 characters" required
                value={pwForm.new_password}
                onChange={e => setPwForm(p => ({ ...p, new_password: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm New Password</label>
              <input type="password" className="input-field" placeholder="Re-enter new password" required
                value={pwForm.confirm_password}
                onChange={e => setPwForm(p => ({ ...p, confirm_password: e.target.value }))} />
            </div>
            <button type="submit" disabled={pwLoading}
              className="btn-primary flex items-center gap-2">
              {pwLoading ? <><div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> Updating...</> : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
