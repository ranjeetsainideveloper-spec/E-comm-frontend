import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { fetchProfile } from '../features/auth/authSlice';
import { fetchMyOrders } from '../features/orders/orderSlice';

export default function Profile() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const myOrders = useSelector((state) => state.orders.items);
  const [form, setForm] = useState({ name: '', phone: '', avatar: '', upiId: '' });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        avatar: user.avatar || '',
        upiId: user.refundDetails?.upiId || ''
      });
    }
  }, [user]);

  useEffect(() => {
    if (user) dispatch(fetchMyOrders());
  }, [dispatch, user]);

  const submit = async (e) => {
    e.preventDefault();
    setStatus('');
    await api.put('/auth/me', {
      name: form.name,
      phone: form.phone,
      avatar: form.avatar,
      refundDetails: {
        ...(user?.refundDetails || {}),
        upiId: form.upiId
      }
    });
    dispatch(fetchProfile());
    setStatus('Profile update ho gaya.');
  };

  const avatarPreviewUrl = form.avatar
    ? (form.avatar.startsWith('http')
      ? form.avatar
      : `${(api.defaults.baseURL || '').replace('/api', '')}${form.avatar}`)
    : '';
  const profileInitial = (user?.name || 'U').slice(0, 1).toUpperCase();

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadingAvatar(true);
      setStatus('');
      const formData = new FormData();
      formData.append('avatar', file);
      const { data } = await api.post('/uploads/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setForm((prev) => ({ ...prev, avatar: data.url || '' }));
      setStatus('Image upload ho gayi. Ab profile update save kar do.');
    } catch (error) {
      setStatus(error.response?.data?.message || 'Image upload nahi ho payi.');
    } finally {
      setUploadingAvatar(false);
      event.target.value = '';
    }
  };

  return (
    <section className="page-wrap profile-shell">
      <article className="card profile-hero">
        <div className="profile-hero-media">
          {avatarPreviewUrl ? (
            <img
              src={avatarPreviewUrl}
              alt="Profile avatar"
              className="profile-avatar"
            />
          ) : (
            <div className="profile-avatar profile-avatar-fallback">{profileInitial}</div>
          )}
        </div>
        <div className="profile-hero-copy">
          <p className="profile-eyebrow">Customer Profile</p>
          <h1>{user?.name || 'Shopva Customer'}</h1>
          <p>{user?.email || 'Email not available'}</p>
          <div className="profile-chip-row">
            <span className="profile-chip">Phone: {user?.phone || 'Not added'}</span>
            <span className="profile-chip">Wallet: Rs.{Math.round(user?.wallet?.balance || 0)}</span>
            <span className="profile-chip">UPI: {user?.refundDetails?.upiId || 'Not added'}</span>
          </div>
        </div>
      </article>

      <div className="grid max-w-5xl gap-4 lg:grid-cols-2">
      <form onSubmit={submit} className="card space-y-3 p-5">
        <h2 className="text-2xl font-bold">My Profile</h2>
        <input className="w-full rounded-lg border border-slate-300 p-3" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} placeholder="Name" required />
        <input className="w-full rounded-lg border border-slate-300 p-3" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} placeholder="Phone" />
        <input className="w-full rounded-lg border border-slate-300 p-3" value={form.avatar} onChange={(e) => setForm((prev) => ({ ...prev, avatar: e.target.value }))} placeholder="Avatar URL" />
        <label className="block text-sm text-slate-600">
          Upload profile image
          <input type="file" accept="image/*" onChange={uploadAvatar} className="mt-2 w-full" />
        </label>
        {uploadingAvatar && <p className="text-sm text-slate-500">Image upload ho rahi hai...</p>}
        <input className="w-full rounded-lg border border-slate-300 p-3" value={form.upiId} onChange={(e) => setForm((prev) => ({ ...prev, upiId: e.target.value }))} placeholder="Refund UPI ID" />
        <p className="text-sm text-slate-500">Bank ya UPI refund details ka full form Settings page me bhi available hai.</p>
        {status && <p className="text-sm text-slate-600">{status}</p>}
        <button className="rounded-lg bg-brand-500 px-4 py-2 text-white">Update profile</button>
      </form>
      <article className="card space-y-3 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">Order History</h2>
          <Link to="/help" className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">
            Product Help
          </Link>
        </div>
        {myOrders.length === 0 && <p className="text-sm text-slate-500">No orders yet.</p>}
        {myOrders.map((order) => (
          <div key={order._id} className="rounded-lg border border-slate-200 p-3">
            <p className="text-sm font-semibold">Order #{order._id.slice(-8)}</p>
            <p className="text-xs text-slate-500">{order.orderStatus} | {order.paymentMethod} | {order.paymentStatus}</p>
            <p className="text-sm font-bold text-brand-700">Rs.{Math.round(order.totalAmount)}</p>
          </div>
        ))}
      </article>
      </div>
    </section>
  );
}
