import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import Spinner from '../../components/Spinner';
import { FiSave, FiGlobe, FiMail, FiPhone, FiMapPin, FiFileText, FiShield, FiSmartphone, FiCreditCard } from 'react-icons/fi';

export default function AdminSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/settings').then(res => {
      setSettings(res.data.settings || {});
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', settings);
      toast.success('Settings saved');
    } catch {
      toast.error('Save failed');
    } finally { setSaving(false); }
  };

  const update = (key, value) => setSettings(p => ({ ...p, [key]: value }));

  if (loading) return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-8"><Spinner text="Loading settings..." /></main>
    </div>
  );

  const sections = [
    {
      title: 'General Settings',
      icon: <FiGlobe />,
      fields: [
        { key: 'site_name', label: 'Site Name', icon: <FiGlobe />, type: 'text' },
        { key: 'contact_email', label: 'Contact Email', icon: <FiMail />, type: 'email' },
        { key: 'contact_phone', label: 'Contact Phone', icon: <FiPhone />, type: 'text' },
        { key: 'contact_address', label: 'Address', icon: <FiMapPin />, type: 'text' },
      ],
    },
    {
      title: 'Easypaisa',
      icon: '📱',
      fields: [
        { key: 'easypaisa_account', label: 'Easypaisa Account Number', icon: '📱', type: 'text' },
        { key: 'easypaisa_account_name', label: 'Account Holder Name', icon: '👤', type: 'text' },
      ],
    },
    {
      title: 'JazzCash',
      icon: <FiSmartphone />,
      fields: [
        { key: 'jazzcash_account', label: 'JazzCash Account Number', icon: '💳', type: 'text' },
        { key: 'jazzcash_account_name', label: 'Account Holder Name', icon: '👤', type: 'text' },
      ],
    },
    {
      title: 'SadaPay',
      icon: <FiCreditCard />,
      fields: [
        { key: 'sadapay_account', label: 'SadaPay Account / Phone', icon: '💳', type: 'text' },
        { key: 'sadapay_account_name', label: 'Account Holder Name', icon: '👤', type: 'text' },
      ],
    },
    {
      title: 'NayaPay',
      icon: <FiCreditCard />,
      fields: [
        { key: 'nayapay_account', label: 'NayaPay Account / Phone', icon: '💳', type: 'text' },
        { key: 'nayapay_account_name', label: 'Account Holder Name', icon: '👤', type: 'text' },
      ],
    },
    {
      title: 'Bank Account',
      icon: '🏦',
      fields: [
        { key: 'bank_name', label: 'Bank Name', icon: '🏛️', type: 'text' },
        { key: 'bank_account_title', label: 'Account Title', icon: '👤', type: 'text' },
        { key: 'bank_account_number', label: 'Account Number', icon: '🔢', type: 'text' },
        { key: 'bank_iban', label: 'IBAN', icon: '🔢', type: 'text' },
      ],
    },
    {
      title: 'Policies',
      icon: <FiFileText />,
      fields: [
        { key: 'cancellation_policy', label: 'Cancellation Policy', icon: <FiFileText />, type: 'textarea' },
        { key: 'terms', label: 'Terms & Conditions', icon: <FiFileText />, type: 'textarea' },
        { key: 'privacy_policy', label: 'Privacy Policy', icon: <FiShield />, type: 'textarea' },
      ],
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-2xl font-bold mb-8">Site Settings</h1>

        <div className="max-w-2xl">
          <form onSubmit={handleSave} className="space-y-6">
            {sections.map(section => (
              <div key={section.title} className="card p-5">
                <h2 className="font-bold text-gray-900 flex items-center gap-2 mb-4 text-lg">
                  {typeof section.icon === 'string' ? <span>{section.icon}</span> : section.icon}
                  {section.title}
                </h2>
                <div className="space-y-4">
                  {section.fields.map(f => (
                    <div key={f.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        {typeof f.icon === 'string' ? <span className="mr-1.5">{f.icon}</span> : <span className="mr-1.5 inline-flex">{f.icon}</span>}
                        {f.label}
                      </label>
                      {f.type === 'textarea' ? (
                        <textarea className="input-field" rows={4} value={settings[f.key] || ''}
                          onChange={e => update(f.key, e.target.value)} />
                      ) : (
                        <input type={f.type} className="input-field" value={settings[f.key] || ''}
                          onChange={e => update(f.key, e.target.value)} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <button type="submit" disabled={saving}
              className="btn-primary flex items-center gap-2">
              <FiSave /> {saving ? 'Saving...' : 'Save All Settings'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
