import React from 'react';
import { Link } from 'react-router-dom';

const banners = [
  {
    title: 'Big Fashion Days',
    subtitle: 'Up to 70% off on top brands',
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=80'
  },
  {
    title: 'Beauty and Skincare Fest',
    subtitle: 'Glow kits starting at Rs.199',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1400&q=80'
  },
  {
    title: 'Electronics Carnival',
    subtitle: 'Earbuds, smartwatches and more',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1400&q=80'
  }
];

export default function BannerCarousel() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {banners.map((banner) => (
        <div
          key={banner.title}
          className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-white"
        >
          <img src={banner.image} alt={banner.title} className="h-44 w-full object-cover opacity-70" />
          <div className="absolute inset-0 flex flex-col justify-end p-4">
            <p className="text-lg font-bold">{banner.title}</p>
            <p className="text-sm text-slate-100">{banner.subtitle}</p>
            <Link to="/products" className="mt-3 w-fit rounded-lg bg-brand-500 px-3 py-1 text-sm font-semibold">
              Shop now
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
