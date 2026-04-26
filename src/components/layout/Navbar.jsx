import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const cartCount = useSelector((state) => state.cart.items.length);
  const savedCount = useSelector((state) => state.wishlist.items.length);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const onLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40">
      <div className={`py-1.5 text-center text-xs font-semibold tracking-wide ${isDark ? 'bg-[#0f3f49] text-[#dff8ff]' : 'bg-[#0f8b9d] text-[#fff4df]'}`}>
        Free delivery on orders above Rs.699
      </div>
      <div className={`border-b shadow-[0_10px_30px_rgba(15,139,157,0.08)] backdrop-blur ${isDark ? 'border-white/10 bg-gradient-to-r from-[#111827] via-[#172033] to-[#0f2430]' : 'border-[#f3c78b] bg-gradient-to-r from-[#fff7eb] via-[#fffdf8] to-[#eef9fa]'}`}>
        <div className="page-wrap flex min-h-[88px] items-center justify-between gap-4 py-3">
          <Link
            to="/"
            className={`flex items-center rounded-2xl px-3 py-2 shadow-[0_8px_24px_rgba(249,158,26,0.12)] ring-1 ${isDark ? 'bg-white/10 ring-white/10' : 'bg-white/70 ring-[#f6d9a8]'}`}
          >
            <img src="/shopva_logo.jpg" alt="ShopVa" className="h-14 w-auto object-contain sm:h-16" />
          </Link>
          <nav className={`hidden items-center gap-2 text-sm font-semibold md:flex ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>
            <NavLink to="/products" className="rounded-full px-4 py-2 transition hover:bg-[#0f8b9d]/10 hover:text-[#0f8b9d]">Products</NavLink>
            <NavLink to="/wishlist" className="rounded-full px-4 py-2 transition hover:bg-[#0f8b9d]/10 hover:text-[#0f8b9d]">Saved Items ({savedCount})</NavLink>
            <NavLink to="/orders" className="rounded-full px-4 py-2 transition hover:bg-[#0f8b9d]/10 hover:text-[#0f8b9d]">Orders</NavLink>
            <NavLink to="/settings" className="rounded-full px-4 py-2 transition hover:bg-[#0f8b9d]/10 hover:text-[#0f8b9d]">Settings</NavLink>
            <NavLink to="/cart" className="rounded-full bg-[#f99e1a]/10 px-4 py-2 text-[#be6b00] transition hover:bg-[#f99e1a]/20">Cart ({cartCount})</NavLink>
          </nav>
          <div className="flex items-center gap-2 text-sm">
            {user ? (
              <>
                <Link to="/settings" className={`rounded-xl border px-3 py-2 font-medium ${isDark ? 'border-white/15 bg-white/10 text-white' : 'border-[#8ccfd6] bg-white/80 text-[#0f6170]'}`}>{user.name || 'Settings'}</Link>
                <button onClick={onLogout} className="hidden rounded-xl bg-[#0f8b9d] px-3 py-2 font-medium text-white shadow-[0_8px_20px_rgba(15,139,157,0.2)] md:inline-flex">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className={`rounded-xl border px-3 py-2 font-medium ${isDark ? 'border-white/15 bg-white/10 text-white' : 'border-[#8ccfd6] bg-white/80 text-[#0f6170]'}`}>Login</Link>
                <Link to="/register" className="rounded-xl bg-[#f99e1a] px-3 py-2 font-medium text-white shadow-[0_8px_20px_rgba(249,158,26,0.24)]">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
