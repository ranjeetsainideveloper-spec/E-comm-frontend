import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

export default function Footer() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <footer className={`mt-12 border-t ${isDark ? 'border-white/10 bg-[#0f172a] text-slate-100' : 'border-slate-200 bg-white'}`}>
      <div className="page-wrap grid gap-6 py-8 md:grid-cols-[1.5fr_1fr] md:items-start">
        <div>
          <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Shopva</p>
          <p className={`mt-2 max-w-2xl text-sm leading-6 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
           “Enjoy secure online shopping for fashion and lifestyle products with transparent payment, shipping, privacy, and return policies.”
            shipping, privacy and return policies.
          </p>
          <p className={`mt-3 text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Email: support@shopva.in</p>
        </div>
        <div>
          <p className={`text-sm font-semibold uppercase tracking-[0.2em] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Important Links
          </p>
          <div className={`mt-3 flex flex-col gap-2 text-sm ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            <Link className="transition hover:text-[#0f8b9d]" to="/privacy">Privacy Policy</Link>
            <Link className="transition hover:text-[#0f8b9d]" to="/terms">Terms & Conditions</Link>
            <Link className="transition hover:text-[#0f8b9d]" to="/returns">Return, Refund & Exchange Policy</Link>
            <Link className="transition hover:text-[#0f8b9d]" to="/shipping">Shipping & Delivery Policy</Link>
          </div>
        </div>
      </div>
      <div className={isDark ? 'border-t border-white/10' : 'border-t border-slate-200'}>
        <div className={`page-wrap py-4 text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Copyright {new Date().getFullYear()} © Shopva. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
