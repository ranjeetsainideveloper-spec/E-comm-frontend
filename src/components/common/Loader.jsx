import React from 'react';

export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 text-center text-slate-500">
      {text}
    </div>
  );
}
