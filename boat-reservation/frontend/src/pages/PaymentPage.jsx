import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import { FiArrowLeft, FiCheckCircle, FiCreditCard, FiDollarSign, FiMapPin, FiClock, FiUsers, FiAlertCircle } from 'react-icons/fi';

const paymentMethods = [
  { id: 'easypaisa', label: 'Easypaisa', icon: '📱', desc: 'Pay via Easypaisa mobile account' },
  { id: 'jazzcash', label: 'JazzCash', icon: '💳', desc: 'Pay via JazzCash mobile account' },
  { id: 'sadapay', label: 'SadaPay', icon: '💳', desc: 'Pay via SadaPay account' },
  { id: 'nayapay', label: 'NayaPay', icon: '💳', desc: 'Pay via NayaPay account' },
  { id: 'bank_account', label: 'Bank Account', icon: '🏦', desc: 'Pay via bank transfer / IBFT' },
  { id: 'cash', label: 'Cash', icon: '💵', desc: 'Pay in cash at the location' },
];

const fieldIcons = {
  mobile_number: '📱',
  transaction_id: '🔢',
  account_number: '🔢',
};

const fieldPlaceholders = {
  easypaisa: { mobile_number: 'e.g. 0300-1234567', transaction_id: 'e.g. EP12345678' },
  jazzcash: { mobile_number: 'e.g. 0300-1234567', transaction_id: 'e.g. JC12345678' },
  sadapay: { account_number: 'e.g. 0300-1234567', transaction_id: 'e.g. SP12345678' },
  nayapay: { account_number: 'e.g. 0300-1234567', transaction_id: 'e.g. NP12345678' },
  bank_account: { account_number: 'e.g. 1234567890', transaction_id: 'e.g. BTR12345678' },
};

const fieldValidation = {
  mobile_number: v => /^0[3-9]\d{2}-?\d{7}$/.test(v) ? '' : 'Enter a valid Pakistani mobile number (03XX-XXXXXXX)',
  transaction_id: v => v?.length >= 4 ? '' : 'Enter a valid transaction ID',
  account_number: v => v?.length >= 6 ? '' : 'Enter a valid account number',
};

export default function PaymentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState('');
  const [details, setDetails] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [fields, setFields] = useState({});
  const [requiredFields, setRequiredFields] = useState([]);
  const [accountDetails, setAccountDetails] = useState(null);
  const [enteredAmount, setEnteredAmount] = useState('');
  const [amountTouched, setAmountTouched] = useState(false);

  useEffect(() => {
    api.get(`/reservations/${id}`).then(res => {
      setReservation(res.data.reservation);
    }).catch(() => {
      toast.error('Reservation not found');
      navigate('/my-reservations');
    }).finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => {
    if (!method) {
      setFields({});
      setRequiredFields([]);
      setDetails({});
      setTouched({});
      setAccountDetails(null);
      return;
    }
    api.get(`/payments/fields?method=${method}`).then(res => {
      if (res.data.success) {
        setFields(res.data.fields);
        setRequiredFields(res.data.required);
        const initial = {};
        Object.keys(res.data.fields).forEach(k => { initial[k] = ''; });
        setDetails(prev => {
          const merged = { ...initial };
          Object.keys(prev).forEach(k => { if (k in initial) merged[k] = prev[k]; });
          return merged;
        });
        setTouched({});
      }
    }).catch(() => {
      setFields({});
      setRequiredFields([]);
    });
    api.get(`/payments/account/${method}`).then(res => {
      if (res.data.success) setAccountDetails(res.data.details);
    }).catch(() => setAccountDetails(null));
  }, [method]);

  const handleDetailChange = (key, value) => {
    setDetails(prev => ({ ...prev, [key]: value }));
    setTouched(prev => ({ ...prev, [key]: true }));
  };

  const errors = useMemo(() => {
    const errs = {};
    if (!method) return errs;
    Object.keys(details).forEach(key => {
      if (touched[key]) {
        const validate = fieldValidation[key];
        if (validate) {
          const msg = validate(details[key]);
          if (msg) errs[key] = msg;
        }
        if (requiredFields.includes(key) && !details[key]?.trim()) {
          errs[key] = fields[key] + ' is required';
        }
      }
    });
    return errs;
  }, [details, touched, method, requiredFields, fields]);

  const expectedAmount = useMemo(() => {
    if (!reservation) return 0;
    return Number(reservation.TOTAL_AMOUNT);
  }, [reservation]);

  const amountError = useMemo(() => {
    if (!amountTouched || !enteredAmount) return '';
    const num = Number(enteredAmount);
    if (isNaN(num) || num <= 0) return 'Enter a valid amount';
    if (num !== expectedAmount) return `Amount must be exactly PKR ${expectedAmount.toLocaleString()}`;
    return '';
  }, [enteredAmount, expectedAmount, amountTouched]);

  const isAmountValid = useMemo(() => {
    if (!enteredAmount) return false;
    if (method === 'cash') return true;
    return Number(enteredAmount) === expectedAmount;
  }, [enteredAmount, expectedAmount, method]);

  const isFormValid = useMemo(() => {
    if (!method) return false;
    if (method === 'cash') return true;
    if (!isAmountValid) return false;
    return requiredFields.every(f => {
      if (fieldValidation[f]) {
        return !fieldValidation[f](details[f]) && details[f]?.trim();
      }
      return details[f]?.trim();
    });
  }, [method, requiredFields, details, isAmountValid]);

  const handlePay = async () => {
    setSubmitting(true);
    try {
      const payload = { reservation_id: parseInt(id), method, amount_confirmed: Number(enteredAmount) };
      if (method !== 'cash' && Object.keys(details).length > 0) {
        payload.payment_details = details;
      }
      await api.post('/payments', payload);
      toast.success('Payment submitted for admin verification!');
      navigate(`/my-reservations/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally { setSubmitting(false); }
  };

  if (loading) return <Spinner text="Loading payment info..." />;
  if (!reservation) return null;

  const r = reservation;
  if (r.PAYMENT_STATUS === 'paid') {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Already Paid</h1>
        <p className="text-gray-500 mb-6">This booking has already been paid for.</p>
        <Link to={`/my-reservations/${id}`} className="btn-primary">View Booking</Link>
      </div>
    );
  }

  const hours = r.DURATION_HOURS || ((new Date(r.END_DATETIME) - new Date(r.START_DATETIME)) / 3600000);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <Link to={`/my-reservations/${id}`} className="flex items-center gap-2 text-gray-500 hover:text-primary mb-6 font-medium text-sm">
        <FiArrowLeft /> Back to Booking
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-8">Complete Payment</h1>

      <div className="space-y-6">
        <div className="card p-6">
          <h2 className="font-bold text-gray-900 mb-4">Booking Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center text-2xl shrink-0">
                🚢
              </div>
              <div>
                <p className="font-semibold text-gray-900">{r.BOAT_NAME}</p>
                <div className="flex items-center gap-3 text-gray-500 text-xs mt-1">
                  <span className="flex items-center gap-1"><FiMapPin size={12} /> {r.LOCATION}</span>
                  <span className="flex items-center gap-1"><FiUsers size={12} /> {r.PASSENGERS} pax</span>
                </div>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-3 grid grid-cols-2 gap-3">
              <div>
                <p className="text-gray-400 text-xs">Start</p>
                <p className="font-medium text-gray-900">{new Date(r.START_DATETIME).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">End</p>
                <p className="font-medium text-gray-900">{new Date(r.END_DATETIME).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">Duration</p>
                <p className="font-medium text-gray-900">{hours.toFixed(1)} hours</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">Boat Type</p>
                <p className="font-medium text-gray-900 capitalize">{r.BOAT_TYPE}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-bold text-gray-900 mb-4">Select Payment Method</h2>
          <div className="space-y-3">
            {paymentMethods.map(pm => (
              <label key={pm.id}
                className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${method === pm.id ? 'border-primary bg-sky-50' : 'border-gray-100 hover:border-gray-200'}`}>
                <input type="radio" name="method" value={pm.id}
                  checked={method === pm.id}
                  onChange={e => setMethod(e.target.value)}
                  className="accent-primary w-4 h-4" />
                <span className="text-2xl">{pm.icon}</span>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{pm.label}</p>
                  <p className="text-xs text-gray-500">{pm.desc}</p>
                </div>
                {method === pm.id && <FiCheckCircle className="text-primary shrink-0" size={20} />}
              </label>
            ))}
          </div>
        </div>

        {method && method !== 'cash' && accountDetails && (
          <div className="card p-6 border-2 border-primary/20 bg-gradient-to-br from-sky-50 to-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">{paymentMethods.find(pm => pm.id === method)?.icon || '💳'}</span>
                <div>
                  <h2 className="font-bold text-gray-900">Send Payment To</h2>
                  <p className="text-xs text-gray-400">{paymentMethods.find(pm => pm.id === method)?.label}</p>
                </div>
              </div>

              {/* Mobile wallet number - big and prominent */}
              {(accountDetails.account) && (
                <div className="bg-white rounded-xl border-2 border-primary/20 p-4 mb-3 text-center">
                  <p className="text-xs text-gray-400 mb-1">Account Number</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 font-mono tracking-widest select-all">
                    {accountDetails.account}
                  </p>
                </div>
              )}

              {/* Bank account details */}
              {accountDetails.bank_name && (
                <div className="bg-white rounded-xl border border-gray-200 p-4 mb-3">
                  <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
                    <div>
                      <p className="text-xs text-gray-400">Bank</p>
                      <p className="font-semibold text-gray-900">{accountDetails.bank_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Account Title</p>
                      <p className="font-semibold text-gray-900">{accountDetails.account_title}</p>
                    </div>
                    {accountDetails.account_number && (
                      <div className="col-span-2">
                        <p className="text-xs text-gray-400">Account Number</p>
                        <p className="text-xl font-bold text-gray-900 font-mono tracking-widest select-all">{accountDetails.account_number}</p>
                      </div>
                    )}
                    {accountDetails.iban && (
                      <div className="col-span-2">
                        <p className="text-xs text-gray-400">IBAN</p>
                        <p className="text-lg font-bold text-gray-900 font-mono tracking-widest select-all">{accountDetails.iban}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Account name for mobile wallets */}
              {accountDetails.account_name && !accountDetails.bank_name && (
                <div className="text-center mb-3">
                  <p className="text-xs text-gray-400">Account Name</p>
                  <p className="font-semibold text-gray-900">{accountDetails.account_name}</p>
                </div>
              )}

              <button
                onClick={() => {
                  const number = accountDetails.account_number || accountDetails.account || '';
                  const name = accountDetails.account_name || accountDetails.account_title || '';
                  const bank = accountDetails.bank_name || '';
                  const iban = accountDetails.iban || '';
                  const lines = [bank, name, number, iban].filter(Boolean);
                  navigator.clipboard.writeText(lines.join('\n'));
                  toast.success('Account details copied!');
                }}
                className="w-full py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
              >
                📋 Copy Account Number
              </button>
            </div>
          </div>
        )}

        {method && method !== 'cash' && Object.keys(fields).length > 0 && (
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="font-bold text-gray-900">Enter Payment Details</h2>
              <span className="text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full font-medium">
                {paymentMethods.find(pm => pm.id === method)?.label || method}
              </span>
            </div>

            <div className="space-y-4">
              {/* Amount confirmation field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  <span className="mr-1.5">💵</span>
                  Confirm Amount <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">PKR</span>
                  <input
                    type="number"
                    value={enteredAmount}
                    onChange={e => { setEnteredAmount(e.target.value); setAmountTouched(true); }}
                    placeholder={`Enter ${expectedAmount.toLocaleString()}`}
                    className={`input-field w-full pl-14 ${amountError ? 'border-red-300 focus:ring-red-400' : amountTouched && !amountError && enteredAmount ? 'border-green-300' : ''}`}
                  />
                </div>
                {amountTouched && amountError && (
                  <p className="flex items-center gap-1 text-xs text-red-500 mt-1.5">
                    <FiAlertCircle size={12} /> {amountError}
                  </p>
                )}
                {amountTouched && !amountError && enteredAmount && (
                  <p className="flex items-center gap-1 text-xs text-green-600 mt-1.5 font-medium">
                    <FiCheckCircle size={12} /> Amount confirmed — PKR {expectedAmount.toLocaleString()}
                  </p>
                )}
              </div>

              {Object.entries(fields).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <span className="mr-1.5">{fieldIcons[key] || '📋'}</span>
                    {label}
                    {requiredFields.includes(key) && <span className="text-red-400 ml-0.5">*</span>}
                  </label>
                  <input
                    type="text"
                    value={details[key] || ''}
                    onChange={e => handleDetailChange(key, e.target.value)}
                    placeholder={fieldPlaceholders[method]?.[key] || `Enter ${label.toLowerCase()}`}
                    className={`input-field w-full ${errors[key] ? 'border-red-300 focus:ring-red-400' : ''}`}
                  />
                  {touched[key] && errors[key] && (
                    <p className="flex items-center gap-1 text-xs text-red-500 mt-1.5">
                      <FiAlertCircle size={12} /> {errors[key]}
                    </p>
                  )}
                  {touched[key] && !errors[key] && details[key]?.trim() && (
                    <p className="text-xs text-green-500 mt-1.5 flex items-center gap-1">
                      <FiCheckCircle size={12} /> Looks good
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {method === 'cash' && (
          <div className="card p-6 border-2 border-green-100 bg-green-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-xl">
                💵
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Cash Payment</h2>
                <p className="text-sm text-gray-500">Pay the full amount in cash at the boat location before departure.</p>
              </div>
            </div>
          </div>
        )}

        <div className="card p-6 bg-gradient-to-r from-primary to-sky-600 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/80 text-sm">Total Amount</span>
            <span className="text-white/80 text-sm">
              {method ? `via ${paymentMethods.find(pm => pm.id === method)?.label || method}` : 'Select a method'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-3xl font-extrabold">PKR {Number(r.TOTAL_AMOUNT).toLocaleString()}</span>
            <FiDollarSign size={28} className="text-white/50" />
          </div>
        </div>

        <button
          onClick={handlePay}
          disabled={submitting || !method || !isFormValid}
          className="btn-primary w-full py-4 text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</>
          ) : !method ? (
            <>Please select a payment method</>
          ) : !isFormValid ? (
            <><FiAlertCircle /> Confirm amount and fill in payment details</>
          ) : (
            <><FiCreditCard /> Pay PKR {Number(r.TOTAL_AMOUNT).toLocaleString()}</>
          )}
        </button>

        <p className="text-center text-xs text-gray-400">
          By proceeding, you agree to our Terms & Conditions and Cancellation Policy.
        </p>
      </div>
    </div>
  );
}
