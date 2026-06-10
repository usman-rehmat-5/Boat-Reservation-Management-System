import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../utils/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset email sent!');
    } catch (err) { toast.error(err.response?.data?.message || 'Something went wrong'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="card p-8 max-w-md w-full">
        <h2 className="text-xl font-bold mb-2">Forgot Password</h2>
        <p className="text-gray-500 text-sm mb-6">Enter your email to receive a reset link.</p>
        {sent ? (
          <div className="text-center py-6">
            <div className="text-4xl mb-3">📧</div>
            <p className="text-gray-700 font-medium">Check your email!</p>
            <p className="text-gray-500 text-sm mt-1">Reset link sent to {email}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" className="input-field" placeholder="your@email.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}
        <div className="text-center mt-4">
          <Link to="/login" className="text-sm text-primary hover:underline font-medium">Back to Login</Link>
        </div>
      </div>
    </div>
  );
}
