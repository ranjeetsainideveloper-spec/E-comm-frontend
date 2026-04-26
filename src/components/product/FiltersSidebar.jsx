import React from 'react';

export default function FiltersSidebar({ filters, setFilters, meta }) {
  const update = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <aside className="card space-y-4 p-4">
      <div>
        <p className="mb-2 text-sm font-semibold">Category</p>
        <select
          className="w-full rounded-lg border border-slate-300 p-2"
          value={filters.category}
          onChange={(e) => update('category', e.target.value)}
        >
          <option value="">All</option>
          {meta.categories?.map((cat) => (
            <option key={cat._id} value={cat.slug}>{cat.name}</option>
          ))}
        </select>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Brand</p>
        <select
          className="w-full rounded-lg border border-slate-300 p-2"
          value={filters.brand}
          onChange={(e) => update('brand', e.target.value)}
        >
          <option value="">All</option>
          {meta.brands?.map((brand) => (
            <option key={brand} value={brand}>{brand}</option>
          ))}
        </select>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Size</p>
        <select
          className="w-full rounded-lg border border-slate-300 p-2"
          value={filters.size}
          onChange={(e) => update('size', e.target.value)}
        >
          <option value="">All</option>
          {meta.sizes?.map((size) => (
            <option key={size} value={size}>{size}</option>
          ))}
        </select>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Sort By</p>
        <select
          className="w-full rounded-lg border border-slate-300 p-2"
          value={filters.sort}
          onChange={(e) => update('sort', e.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="low_to_high">Price low to high</option>
          <option value="high_to_low">Price high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Minimum Rating</p>
        <input
          type="range"
          min="0"
          max="5"
          step="0.5"
          value={filters.minRating}
          onChange={(e) => update('minRating', e.target.value)}
          className="w-full"
        />
        <p className="text-xs text-slate-500">{filters.minRating} and above</p>
      </div>
    </aside>
  );
}
