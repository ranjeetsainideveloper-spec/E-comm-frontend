import React from 'react';

export default function RatingStars({ value = 0 }) {
  const full = Math.round(value);
  return (
    <div className="flex items-center gap-1 text-amber-500">
      {[1, 2, 3, 4, 5].map((num) => (
        <span key={num}>{num <= full ? '?' : '?'}</span>
      ))}
      <span className="ml-1 text-xs text-slate-500">{value}</span>
    </div>
  );
}
