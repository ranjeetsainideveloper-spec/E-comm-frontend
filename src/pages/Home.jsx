import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import BannerCarousel from '../components/common/BannerCarousel';
import ProductCard from '../components/product/ProductCard';
import Loader from '../components/common/Loader';
import { fetchFeatured } from '../features/products/productSlice';
import { addToCart } from '../features/cart/cartSlice';
import { toggleWishlist, fetchWishlist } from '../features/wishlist/wishlistSlice';
import api from '../services/api';
import usePageMeta from '../hooks/usePageMeta';

export default function Home() {
  usePageMeta({
    title: 'ShopVa | Trending Fashion, Beauty and Electronics Deals',
    description: 'Explore featured products, secure checkout and daily ecommerce deals across fashion, beauty and electronics on ShopVa.',
    url: 'https://shopva.in/'
  });

  const dispatch = useDispatch();
  const { featured, loading } = useSelector((state) => state.products);
  const { items: wishlist } = useSelector((state) => state.wishlist);
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchFeatured());
  }, [dispatch]);

  useEffect(() => {
    if (user) dispatch(fetchWishlist());
  }, [dispatch, user]);

  const addCart = (product) => {
    if (!user) {
      navigate('/login');
      return;
    }
    dispatch(addToCart({ productId: product._id, quantity: 1, size: product.sizes?.[0] || '' }));
  };

  const buyNow = async (product) => {
    if (!user) {
      navigate('/login');
      return;
    }
    await dispatch(addToCart({ productId: product._id, quantity: 1, size: product.sizes?.[0] || '' }));
    navigate('/checkout');
  };

  const toggleFav = (productId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    dispatch(toggleWishlist(productId));
  };

  const likeProduct = async (productId) => {
    if (!user) {
      navigate('/login');
      return null;
    }
    const { data } = await api.post(`/products/${productId}/like`);
    return data.likes;
  };

  const submitHeroSearch = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    navigate(query ? `/products?q=${encodeURIComponent(query)}` : '/products');
  };

  const heroProduct = featured[0];
  const latestProducts = featured.slice(0, 4);
  const spotlightProducts = featured.slice(4, 6);
  const trendingProducts = featured.slice(0, 8);
  const adProducts = featured.slice(6, 10);

  return (
    <section className="page-wrap space-y-8">
      <section className="overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#0b1220_0%,#0f8b9d_48%,#f99e1a_100%)] p-6 text-white shadow-[0_24px_70px_rgba(15,139,157,0.18)] md:p-10">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-5">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.3em]">
              Marketplace Spotlight
            </span>
            <div className="space-y-3">
              <h1 className="max-w-3xl text-4xl font-black leading-tight md:text-5xl">
                “Discover products on ShopVa through banners, latest highlights, and featured spotlights.”
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-white/85 md:text-base">
               “Search for trending products, best deals, and exclusive offers on ShopVa.”
              </p>
            </div>
            <form onSubmit={submitHeroSearch} className="flex max-w-2xl flex-col gap-3 sm:flex-row">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find your perfect products on ShopVa..."
                className="w-full rounded-full border border-white/20 bg-white/12 px-5 py-3 text-sm text-gray-600 placeholder:text-gray-400 outline-none backdrop-blur"
              />
              <button type="submit" className="rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-900">
                Search
              </button>
            </form>
            <div className="flex flex-wrap gap-3">
              <Link to="/products" className="rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:scale-[1.02]">
                Explore Products
              </Link>
              <Link to="/wishlist" className="rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white">
                Saved Picks
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <p className="text-2xl font-black">Top Ads</p>
                <p className="mt-1 text-sm text-white/75">Top products featured with premium ad-style spotlight for maximum visibility.</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <p className="text-2xl font-black">Latest Drop</p>
                <p className="mt-1 text-sm text-white/75">Discover fresh arrivals showcased in a dedicated section for easy browsing.</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <p className="text-2xl font-black">Big Deals</p>
                <p className="mt-1 text-sm text-white/75">Explore exclusive discounts and deal-driven products for the best savings.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[1.75rem] border border-white/15 bg-black/20 p-4 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/70">Featured Banner </p>
              {heroProduct ? (
                <div className="mt-4 space-y-4">
                  <img
                    src={heroProduct.thumbnail || heroProduct.images?.[0] || 'https://via.placeholder.com/600x400'}
                    alt={heroProduct.name}
                    className="h-64 w-full rounded-[1.4rem] object-cover"
                  />
                  <div className="space-y-2">
                    <p className="text-xl font-black">{heroProduct.name}</p>
                    <p className="text-sm text-white/75">{heroProduct.brand || 'ShopVa Highlight'}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-white/60">Launch Price</p>
                        <p className="text-2xl font-black">Rs.{Math.round(heroProduct.finalPrice || heroProduct.price)}</p>
                      </div>
                      <Link to={`/products/${heroProduct._id}`} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-900">
                        View Product
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-white/75">Admin panel se featured products add hote hi hero banner auto fill ho jayega.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        {[
          { title: 'Today Trending', copy: 'Fast-moving styles aur viral picks' },
          { title: 'Latest Launches', copy: 'Newly added products ko first-row visibility' },
          { title: 'Sponsored Slots', copy: 'Banner-like promotional spotlight blocks' },
          { title: 'Repeat Shoppers', copy: 'Quick discover, cart aur checkout funnel' }
        ].map((item) => (
          <article key={item.title} className="card rounded-[1.5rem] p-5">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-[#0f8b9d]">{item.title}</p>
            <p className="mt-3 text-sm leading-6 text-slate-600">{item.copy}</p>
          </article>
        ))}
      </section>

      <BannerCarousel />

      {!loading && latestProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#0f8b9d]">Latest Highlights</p>
              <h2 className="text-3xl font-black text-slate-900">Discover fresh arrivals that stand out with ad-style performance.</h2>
            </div>
            <Link to="/products" className="text-sm font-semibold text-[#0f8b9d]">View all</Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {latestProducts.map((product, index) => (
              <Link
                key={product._id}
                to={`/products/${product._id}`}
                className={`card group overflow-hidden rounded-[1.7rem] border-0 p-0 ${index === 0 ? 'md:col-span-2 md:grid md:grid-cols-[1.05fr_0.95fr]' : ''}`}
              >
                <img
                  src={product.thumbnail || product.images?.[0] || 'https://via.placeholder.com/500'}
                  alt={product.name}
                  className={`w-full object-cover transition duration-300 group-hover:scale-105 ${index === 0 ? 'h-full min-h-[320px]' : 'h-60'}`}
                />
                <div className={`p-5 ${index === 0 ? 'flex flex-col justify-center bg-[linear-gradient(135deg,#fff7eb,#fff)]' : ''}`}>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0f8b9d]">Latest Pick</p>
                  <h3 className="mt-2 text-xl font-black text-slate-900">{product.name}</h3>
                  <p className="mt-2 text-sm text-slate-500">{product.brand || 'ShopVa Choice'} {product.discount ? `| ${product.discount}% off` : ''}</p>
                  <p className="mt-4 text-2xl font-black text-slate-900">Rs.{Math.round(product.finalPrice || product.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {!loading && spotlightProducts.length > 0 && (
        <section className="grid gap-4 lg:grid-cols-2">
          {spotlightProducts.map((product, index) => (
            <article
              key={product._id}
              className="relative overflow-hidden rounded-[2rem] p-6 text-white shadow-[0_20px_50px_rgba(15,23,42,0.18)]"
            >
              <div className="absolute inset-0">
                <img
                  src={product.thumbnail || product.images?.[0] || 'https://via.placeholder.com/800'}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,23,42,0.88),rgba(15,139,157,0.42))]" />
              </div>
              <div className="relative max-w-sm space-y-3">
                <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em]">
                  {index === 0 ? 'Hero Ad Slot' : 'Sponsored Highlight'}
                </span>
                <h3 className="text-3xl font-black leading-tight">{product.name}</h3>
                <p className="text-sm leading-6 text-white/80">
                  Homepage ke premium ad slot me yeh product bold presentation ke saath push hota hai.
                </p>
                <div className="flex items-center gap-3">
                  <p className="text-2xl font-black">Rs.{Math.round(product.finalPrice || product.price)}</p>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                    {product.discount || 0}% OFF
                  </span>
                </div>
                <Link to={`/products/${product._id}`} className="inline-flex rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-900">
                  Shop This Ad
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#0f8b9d]">Trending Grid</p>
            <h2 className="text-3xl font-black">The best products are highlighted.</h2>
          </div>
        </div>
        {loading && <Loader text="Loading featured products..." />}
        {!loading && featured.length === 0 && (
          <div className="card p-6 text-sm text-slate-600">
           No products available or something went wrong.
          </div>
        )}
        {!loading && trendingProducts.length > 0 && (
          <div className="shop-grid-market">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={addCart}
                onBuyNow={buyNow}
                onWishlist={toggleFav}
                onLike={likeProduct}
                wishlisted={wishlist.some((w) => w._id === product._id)}
              />
            ))}
          </div>
        )}
      </div>

      {!loading && adProducts.length > 0 && (
        <section className="space-y-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#0f8b9d]">Ad Performance Zone</p>
            <h2 className="text-3xl font-black">Promote trending, best-quality impulse-buy and low-ticket products with high-impact banner-style visibility.</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {adProducts.map((product) => (
              <div key={product._id} className="card overflow-hidden rounded-[1.8rem] border-0 bg-[linear-gradient(180deg,#fff,#fff7eb)] p-0">
                <img
                  src={product.thumbnail || product.images?.[0] || 'https://via.placeholder.com/500'}
                  alt={product.name}
                  className="h-52 w-full object-cover"
                />
                <div className="space-y-3 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#0f8b9d]">Ad Pick</p>
                  <h3 className="line-clamp-2 text-lg font-black text-slate-900">{product.name}</h3>
                  <p className="text-sm text-slate-500">{product.brand || 'Popular product'}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-xl font-black">Rs.{Math.round(product.finalPrice || product.price)}</p>
                    <span className="rounded-full bg-[#0f8b9d]/10 px-3 py-1 text-xs font-semibold text-[#0f8b9d]">
                      {product.discount || 0}% off
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => buyNow(product)}
                    className="w-full rounded-full bg-slate-900 px-4 py-3 text-sm font-bold text-white"
                  >
                    Promote This Buy
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
