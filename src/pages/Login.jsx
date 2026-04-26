import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../features/auth/authSlice';
import usePageMeta from '../hooks/usePageMeta';

export default function Login() {
  usePageMeta({
    title: 'Login | Shopva',
    description: 'Login to Shopva to access your cart, wishlist, checkout and order history.',
    url: 'https://shopva.in/login',
    robots: 'noindex, follow'
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  const submit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password }));
  };

  return (
    <section className="page-wrap max-w-md">
      <form onSubmit={submit} className="card space-y-3 p-5">
        <h2 className="text-2xl font-bold">Login</h2>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" placeholder="Email" required />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" placeholder="Password" required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="w-full rounded-lg bg-brand-500 px-4 py-2 text-white">{loading ? 'Please wait...' : 'Login'}</button>
        <p className="text-sm">New account? <Link to="/register" className="text-brand-600">Register</Link></p>
      </form>
    </section>
  );
}
