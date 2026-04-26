import React from 'react'
import { Link } from 'react-router-dom'

export default function Navbar({ cartCount, query, setQuery }){
  return (
    <nav className="top-nav" style={{ background: 'linear-gradient(90deg, #fff7eb 0%, #fffdf8 55%, #eef9fa 100%)', borderBottom: '1px solid #f3c78b' }}>
      <div className="container nav-main">
        <div className="brand-wrap">
          <Link to='/' className="brand" style={{ display: 'inline-flex', alignItems: 'center', padding: '0.5rem 0.75rem', borderRadius: '1rem', background: 'rgba(255,255,255,0.75)', boxShadow: '0 8px 24px rgba(249, 158, 26, 0.12)' }}>
            <img src="/shopva_logo.jpg" alt="ShopVa" className="h-16 w-auto object-contain" />
          </Link>
          <span className="brand-tag">ShopVa featured deals</span>
        </div>
        <div className="search-wrap">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search kurti, earbuds, lipstick..."
            style={{ color: '#0f172a' }}
          />
        </div>
        <div className="nav-links">
          <Link to='/products'>Products</Link>
          <Link to='/orders'>Orders</Link>
          <Link to='/cart'>Cart ({cartCount})</Link>
          <Link to='/login'>Login</Link>
        </div>
      </div>
    </nav>
  )
}
