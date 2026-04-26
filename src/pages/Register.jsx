import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../features/auth/authSlice';
import usePageMeta from '../hooks/usePageMeta';

export default function Register() {
  usePageMeta({
    title: 'Register | Shopva',
    description: 'Create a Shopva account to save wishlist items, track orders and enjoy faster checkout.',
    url: 'https://shopva.in/register',
    robots: 'noindex, follow'
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  const submit = (e) => {
    e.preventDefault();
    dispatch(registerUser(form));
  };

  return (
    <section className="page-wrap max-w-md">
      <form onSubmit={submit} className="card space-y-3 p-5">
        <h2 className="text-2xl font-bold">Create Account</h2>
        <input className="w-full rounded-lg border border-slate-300 p-3" placeholder="Name" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
        <input type="email" className="w-full rounded-lg border border-slate-300 p-3" placeholder="Email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} required />
        <input type="password" className="w-full rounded-lg border border-slate-300 p-3" placeholder="Password" value={form.password} onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))} required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="w-full rounded-lg bg-brand-500 px-4 py-2 text-white">{loading ? 'Please wait...' : 'Register'}</button>
        <p className="text-sm">Already have account? <Link to="/login" className="text-brand-600">Login</Link></p>
      </form>
    </section>
  );
}
