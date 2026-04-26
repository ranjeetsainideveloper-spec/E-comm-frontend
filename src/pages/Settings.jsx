import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { logout, setUser } from '../features/auth/authSlice';
import { useTheme } from '../context/ThemeContext';
import usePageMeta from '../hooks/usePageMeta';

const settingLinks = [
  { to: '/orders', title: 'My Orders', copy: 'Recent orders, payment status aur delivery progress yahan se dekh sakte ho.' },
  { to: '/privacy', title: 'Privacy Policy', copy: 'Aapka data kaise use aur secure kiya jata hai uska clear detail yahan hai.' },
  { to: '/terms', title: 'Terms & Conditions', copy: 'Account usage, order acceptance aur purchase rules yahan available hain.' },
  { to: '/shipping', title: 'Shipping Policy', copy: 'Delivery timeline, serviceability aur dispatch rules ko quickly review karo.' }
];

export default function Settings() {
  usePageMeta({
    title: 'Settings | Shopva',
    description: 'Manage your Shopva account details, password, theme preferences and session settings in one place.',
    url: 'https://shopva.in/settings',
    robots: 'noindex, follow'
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { user } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    avatar: '',
    location: '',
    password: '',
    refundDetails: {
      accountHolderName: '',
      bankName: '',
      accountNumber: '',
      ifscCode: '',
      upiId: ''
    }
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [walletHistory, setWalletHistory] = useState([]);
  const [walletLoading, setWalletLoading] = useState(false);
  const [preferences, setPreferences] = useState(() => ({
    orderEmails: JSON.parse(localStorage.getItem('shopva_order_emails') || 'true'),
    offers: JSON.parse(localStorage.getItem('shopva_offers') || 'false')
  }));

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        avatar: user.avatar || '',
        location: user.location || '',
        password: '',
        refundDetails: {
          accountHolderName: user.refundDetails?.accountHolderName || '',
          bankName: user.refundDetails?.bankName || '',
          accountNumber: user.refundDetails?.accountNumber || '',
          ifscCode: user.refundDetails?.ifscCode || '',
          upiId: user.refundDetails?.upiId || ''
        }
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchWalletHistory = async () => {
      if (!user) return;
      try {
        setWalletLoading(true);
        const { data } = await api.get('/wallet/history?limit=10');
        setWalletHistory(data.entries || []);
      } catch (error) {
        console.error('Failed to fetch wallet history:', error);
      } finally {
        setWalletLoading(false);
      }
    };

    fetchWalletHistory();
  }, [user]);

  const updatePreference = (key, value) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    localStorage.setItem(key === 'offers' ? 'shopva_offers' : 'shopva_order_emails', JSON.stringify(value));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        avatar: form.avatar,
        location: form.location,
        refundDetails: form.refundDetails
      };

      if (form.password.trim()) {
        payload.password = form.password;
      }

      const { data } = await api.put('/auth/me', payload);
      const mergedUser = { ...user, ...data };
      dispatch(setUser(mergedUser));
      setForm((prev) => ({ ...prev, password: '' }));
      setMessage({ type: 'success', text: 'Settings successfully update ho gayi hain.' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Settings update nahi ho payi.'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <section className="page-wrap settings-shell">
      <div className="card overflow-hidden rounded-[28px] bg-gradient-to-r from-[#0f8b9d] via-[#1d9aac] to-[#f99e1a] p-6 text-white shadow-[0_24px_60px_rgba(15,139,157,0.2)]">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/75">Settings</p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">Account details, password, theme aur session control sab ek jagah.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85">
          Name aur number update karo, password change karo, dark or light mode choose karo aur zarurat pade to yahin se logout bhi karo.
        </p>
      </div>

      <div className="settings-grid">
        <div className="settings-panel">
          <form onSubmit={submit} className="card space-y-5 p-5 sm:p-6">
            <div>
              <h2 className="text-2xl font-bold">Account Details</h2>
              <p className="mt-2 text-sm settings-note">Profile se related main cheezein yahin se manage karo.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="settings-field">
                <span className="settings-label">Name</span>
                <input
                  className="w-full rounded-xl border border-slate-300 p-3"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Your full name"
                  required
                />
              </label>

              <label className="settings-field">
                <span className="settings-label">Phone Number</span>
                <input
                  className="w-full rounded-xl border border-slate-300 p-3"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="Mobile number"
                />
              </label>

              <label className="settings-field">
                <span className="settings-label">Email</span>
                <input
                  className="w-full rounded-xl border border-slate-300 p-3 opacity-80"
                  value={user?.email || ''}
                  disabled
                />
              </label>

              <label className="settings-field">
                <span className="settings-label">Location</span>
                <input
                  className="w-full rounded-xl border border-slate-300 p-3"
                  value={form.location}
                  onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                  placeholder="City, state or area"
                />
              </label>
            </div>

            <label className="settings-field">
              <span className="settings-label">Avatar URL</span>
              <input
                className="w-full rounded-xl border border-slate-300 p-3"
                value={form.avatar}
                onChange={(e) => setForm((prev) => ({ ...prev, avatar: e.target.value }))}
                placeholder="Profile image URL"
              />
            </label>

            <label className="settings-field">
              <span className="settings-label">Change Password</span>
              <input
                type="password"
                className="w-full rounded-xl border border-slate-300 p-3"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="New password"
              />
            </label>

            <div className="rounded-2xl border border-slate-200 p-4">
              <div>
                <h3 className="text-lg font-bold">Refund Account Details</h3>
                <p className="mt-2 text-sm settings-note">
                  Agar return ke baad refund bank transfer ya UPI se bhejna pade, to yeh details admin ko yahin se mil jayengi.
                </p>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="settings-field">
                  <span className="settings-label">Account Holder Name</span>
                  <input
                    className="w-full rounded-xl border border-slate-300 p-3"
                    value={form.refundDetails.accountHolderName}
                    onChange={(e) => setForm((prev) => ({
                      ...prev,
                      refundDetails: { ...prev.refundDetails, accountHolderName: e.target.value }
                    }))}
                    placeholder="Account holder name"
                  />
                </label>

                <label className="settings-field">
                  <span className="settings-label">Bank Name</span>
                  <input
                    className="w-full rounded-xl border border-slate-300 p-3"
                    value={form.refundDetails.bankName}
                    onChange={(e) => setForm((prev) => ({
                      ...prev,
                      refundDetails: { ...prev.refundDetails, bankName: e.target.value }
                    }))}
                    placeholder="Bank name"
                  />
                </label>

                <label className="settings-field">
                  <span className="settings-label">Account Number</span>
                  <input
                    className="w-full rounded-xl border border-slate-300 p-3"
                    value={form.refundDetails.accountNumber}
                    onChange={(e) => setForm((prev) => ({
                      ...prev,
                      refundDetails: { ...prev.refundDetails, accountNumber: e.target.value }
                    }))}
                    placeholder="Account number"
                  />
                </label>

                <label className="settings-field">
                  <span className="settings-label">IFSC Code</span>
                  <input
                    className="w-full rounded-xl border border-slate-300 p-3"
                    value={form.refundDetails.ifscCode}
                    onChange={(e) => setForm((prev) => ({
                      ...prev,
                      refundDetails: { ...prev.refundDetails, ifscCode: e.target.value.toUpperCase() }
                    }))}
                    placeholder="IFSC code"
                  />
                </label>

                <label className="settings-field md:col-span-2">
                  <span className="settings-label">UPI ID</span>
                  <input
                    className="w-full rounded-xl border border-slate-300 p-3"
                    value={form.refundDetails.upiId}
                    onChange={(e) => setForm((prev) => ({
                      ...prev,
                      refundDetails: { ...prev.refundDetails, upiId: e.target.value }
                    }))}
                    placeholder="example@upi"
                  />
                </label>
              </div>
            </div>

            {message.text && (
              <p className={`text-sm ${message.type === 'success' ? 'text-emerald-600' : 'text-red-600'}`}>{message.text}</p>
            )}

            <button className="rounded-xl bg-[#0f8b9d] px-5 py-3 text-white" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>

          <div className="card space-y-5 p-5 sm:p-6">
            <div>
              <h2 className="text-2xl font-bold">Appearance & Preferences</h2>
              <p className="mt-2 text-sm settings-note">Dark light mode aur basic notification choices ko control karo.</p>
            </div>

            <div className="settings-theme-toggle">
              <button
                type="button"
                className={`settings-theme-option ${theme === 'light' ? 'active' : ''}`}
                onClick={() => setTheme('light')}
              >
                <p className="text-base font-bold">Light Mode</p>
                <p className="mt-2 text-sm settings-note">Bright, clean aur daytime browsing ke liye best.</p>
              </button>
              <button
                type="button"
                className={`settings-theme-option ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => setTheme('dark')}
              >
                <p className="text-base font-bold">Dark Mode</p>
                <p className="mt-2 text-sm settings-note">Low-light use ke liye smooth darker look.</p>
              </button>
            </div>

            <label className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
              <input
                type="checkbox"
                checked={preferences.orderEmails}
                onChange={(e) => updatePreference('orderEmails', e.target.checked)}
                className="mt-1 h-4 w-4"
              />
              <span>
                <span className="block font-semibold">Order Updates</span>
                <span className="block text-sm settings-note">Order, shipping aur payment updates receive karte raho.</span>
              </span>
            </label>

            <label className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
              <input
                type="checkbox"
                checked={preferences.offers}
                onChange={(e) => updatePreference('offers', e.target.checked)}
                className="mt-1 h-4 w-4"
              />
              <span>
                <span className="block font-semibold">Offers & Promotions</span>
                <span className="block text-sm settings-note">Discount alerts aur seasonal deals ke updates local preference me save rahenge.</span>
              </span>
            </label>
          </div>
        </div>

        <div className="settings-panel">
          <div className="card space-y-4 p-5 sm:p-6">
            <div>
              <h2 className="text-2xl font-bold">Shopva Wallet</h2>
              <p className="mt-2 text-sm settings-note">Agar bank details na ho to refund wallet me aa sakta hai, aur usse next order me use kar sakte ho.</p>
            </div>
            <div className="rounded-2xl bg-[#0f8b9d]/10 p-4">
              <p className="text-sm settings-note">Available Balance</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">Rs.{Math.round(user?.wallet?.balance || 0)}</p>
              <p className="mt-2 text-xs settings-note">Wallet refund credits 4 months tak valid rahenge. Uske baad unused amount automatically expire ho jayega.</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold">Recent Transactions</h3>
              {walletLoading ? (
                <p className="text-sm text-slate-500">Loading wallet history...</p>
              ) : walletHistory.length === 0 ? (
                <p className="text-sm text-slate-500">No wallet transactions yet.</p>
              ) : (
                <div className="space-y-2">
                  {walletHistory.map((transaction) => (
                    <div key={transaction._id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-800">{transaction.note}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(transaction.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      <div className={`text-sm font-semibold ${transaction.type === 'CREDIT' ? 'text-emerald-600' : 'text-red-600'}`}>
                        {transaction.type === 'CREDIT' ? '+' : '-'}Rs.{Math.round(transaction.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {walletHistory.length >= 10 && (
                <p className="text-xs text-slate-500 text-center">Showing last 10 transactions</p>
              )}
            </div>
          </div>

          <div className="card space-y-4 p-5 sm:p-6">
            <div>
              <h2 className="text-2xl font-bold">Account Access</h2>
              <p className="mt-2 text-sm settings-note">Session manage karo aur jab chaho securely logout karo.</p>
            </div>
            <div className="rounded-2xl bg-[#0f8b9d]/10 p-4 text-sm text-slate-700">
              Logged in as <span className="font-semibold">{user?.email}</span>
            </div>
            <button type="button" onClick={handleLogout} className="w-full rounded-xl bg-[#dc2626] px-5 py-3 text-white">
              Log Out
            </button>
          </div>

          <div className="card space-y-4 p-5 sm:p-6">
            <div>
              <h2 className="text-2xl font-bold">Useful Settings Links</h2>
              <p className="mt-2 text-sm settings-note">Jo cheezein settings ke saath commonly chahiye hoti hain wo yahan quick access me rakhi hain.</p>
            </div>
            <div className="space-y-3">
              {settingLinks.map((item) => (
                <Link key={item.to} to={item.to} className="block rounded-2xl border border-slate-200 p-4 transition hover:border-[#0f8b9d] hover:bg-[#0f8b9d]/5">
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-sm settings-note">{item.copy}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
